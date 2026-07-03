import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Post, Category, Tag, PostWithRelations, AnalyticsEvent, NewsletterSubscriber } from '../types/database';
import { getSessionId } from '../lib/utils';

export function usePosts(options?: {
  categorySlug?: string;
  tagSlug?: string;
  featured?: boolean;
  limit?: number;
  searchQuery?: string;
}) {
  const [posts, setPosts] = useState<PostWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPosts() {
      try {
        setLoading(true);
        let query = supabase
          .from('posts')
          .select(`
            *,
            category:categories(*)
          `)
          .eq('is_published', true)
          .order('published_at', { ascending: false });

        if (options?.categorySlug) {
          const { data: cat } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', options.categorySlug)
            .maybeSingle();
          if (cat) {
            query = query.eq('category_id', (cat as Category).id);
          }
        }

        if (options?.featured) {
          query = query.eq('is_featured', true);
        }

        if (options?.searchQuery) {
          query = query.or(`title.ilike.%${options.searchQuery}%,excerpt.ilike.%${options.searchQuery}%`);
        }

        if (options?.limit) {
          query = query.limit(options.limit);
        }

        const { data, error } = await query;

        if (error) throw error;

        let postsResult = (data || []) as PostWithRelations[];

        if (options?.tagSlug) {
          const { data: tagData } = await supabase
            .from('tags')
            .select('id')
            .eq('slug', options.tagSlug)
            .maybeSingle();

          if (tagData) {
            const { data: postTags } = await supabase
              .from('post_tags')
              .select('post_id')
              .eq('tag_id', (tagData as Tag).id);

            const postIds = (postTags || []).map((pt: { post_id: string }) => pt.post_id);
            postsResult = postsResult.filter(p => postIds.includes(p.id));
          }
        }

        // Efficiently fetch tags in bulk for all posts (Fixes N+1 query issue)
        const postIds = postsResult.map(p => p.id);
        const { data: postTagsRel } = await supabase
          .from('post_tags')
          .select('post_id, tag_id')
          .in('post_id', postIds);

        const allTagIds = [...new Set((postTagsRel || []).map(r => r.tag_id))];
        const { data: allTagsFetched } = await supabase
          .from('tags')
          .select('*')
          .in('id', allTagIds);

        const fetchedTagsList = (allTagsFetched || []) as Tag[];
        const tagsMap = fetchedTagsList.reduce((acc: Record<string, Tag>, tag: Tag) => {
          acc[tag.id] = tag;
          return acc;
        }, {} as Record<string, Tag>);

        const postsWithTags = postsResult.map(post => {
          const postTagIds = (postTagsRel || [])
            .filter(r => r.post_id === post.id)
            .map(r => r.tag_id);
          const tags = postTagIds.map(id => tagsMap[id]).filter((t): t is Tag => !!t);
          return { ...post, tags };
        });

        // Merge real-time view counts from RPC for public users
        const { data: countsData } = await supabase.rpc('get_post_view_counts');
        const finalPosts = postsWithTags.map((post: PostWithRelations) => {
          const rpcCount = (countsData as any)?.find((c: any) => c.p_id === post.id);
          return {
            ...post,
            view_count: rpcCount ? rpcCount.view_count : (post.view_count || 0)
          };
        });

        setPosts(finalPosts);
      } catch (err) {
        console.error('Error in usePosts:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, [options?.categorySlug, options?.tagSlug, options?.featured, options?.limit, options?.searchQuery]);

  return { posts, loading, error };
}

export function usePost(slug: string) {
  const [post, setPost] = useState<PostWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPost() {
      if (!slug) return;

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('posts')
          .select(`
            *,
            category:categories(*)
          `)
          .eq('slug', slug)
          .maybeSingle();

        if (error) throw error;
        if (!data) {
          setPost(null);
          return;
        }

        const postWithTags = data as PostWithRelations;

        const { data: tagData } = await supabase
          .from('post_tags')
          .select('tag_id')
          .eq('post_id', postWithTags.id);

        if (tagData && tagData.length > 0) {
          const { data: tags } = await supabase
            .from('tags')
            .select('*')
            .in('id', (tagData as { tag_id: string }[]).map(t => t.tag_id));
          postWithTags.tags = (tags || []) as Tag[];
        } else {
          postWithTags.tags = [];
        }

        setPost(postWithTags);
      } catch (err) {
        console.error('Error in usePost:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchPost();
  }, [slug]);

  return { post, loading, error };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const { data } = await supabase
          .from('categories')
          .select('*')
          .order('name');
        setCategories((data || []) as Category[]);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

  return { categories, loading };
}

export function useTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTags() {
      try {
        const { data } = await supabase
          .from('tags')
          .select('*')
          .order('name');
        setTags((data || []) as Tag[]);
      } catch (err) {
        console.error('Error fetching tags:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTags();
  }, []);

  return { tags, loading };
}

export function useTrackPageView(pagePath: string, postId?: string) {
  useEffect(() => {
    if (pagePath.startsWith('/post/') && !postId) return;

    const viewKey = `tracked_${pagePath}_${postId || 'none'}`;
    if (sessionStorage.getItem(viewKey)) {
      return;
    }

    const trackView = async () => {
      try {
        await supabase.from('analytics_events').insert({
          event_type: 'page_view',
          page_path: pagePath,
          post_id: postId || null,
          referrer: document.referrer || null,
          user_agent: navigator.userAgent,
          session_id: getSessionId(),
          created_at: new Date().toISOString(),
        });

        sessionStorage.setItem(viewKey, Date.now().toString());
      } catch (error) {
        console.error('Failed to track page view:', error);
      }
    };

    trackView();
  }, [pagePath, postId]);
}

export function useAnalytics() {
  const [stats, setStats] = useState({
    totalViews: 0,
    uniqueVisitors: 0,
    totalPosts: 0,
    totalSubscribers: 0,
    viewsToday: 0,
    topPosts: [] as Post[],
    recentEvents: [] as AnalyticsEvent[],
    allEvents: [] as AnalyticsEvent[],
    viewsByDay: [] as { date: string; views: number }[],
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayIso = today.toISOString();

      const [
        totalViewsRes,
        totalPostsRes,
        totalSubscribersRes,
        recentEventsRes,
        viewsTodayRes,
        historicalEventsRes
      ] = await Promise.all([
        supabase.from('analytics_events').select('*', { count: 'exact' }).limit(0),
        supabase.from('posts').select('*', { count: 'exact' }).limit(0),
        supabase.from('newsletter_subscribers').select('*', { count: 'exact' }).eq('is_active', true).limit(0),
        supabase.from('analytics_events').select('*').order('created_at', { ascending: false }).limit(20),
        supabase.from('analytics_events').select('*', { count: 'exact' }).gte('created_at', todayIso).limit(0),
        supabase.from('analytics_events')
          .select('created_at, session_id, post_id, referrer, page_path')
          .order('created_at', { ascending: false })
          .limit(2000),
      ]);

      const events = (historicalEventsRes.data || []) as AnalyticsEvent[];
      const uniqueSessionIds = new Set(events.map(e => e.session_id).filter(Boolean));

      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const dateStr = date.toISOString().split('T')[0];
        const count = events.filter(e => e.created_at?.startsWith(dateStr)).length;
        last7Days.push({ date: dateStr, views: count });
      }

      const postCounts = events.reduce((acc, event) => {
        if (event.post_id) {
          acc[event.post_id] = (acc[event.post_id] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      const sortedPostIds = Object.entries(postCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([id]) => id);

      let topPostsData: Post[] = [];
      if (sortedPostIds.length > 0) {
        const { data: postsData } = await supabase
          .from('posts')
          .select('*')
          .in('id', sortedPostIds);

        const postsFetched = (postsData || []) as Post[];
        topPostsData = sortedPostIds
          .map(id => postsFetched.find(p => p.id === id))
          .filter((p): p is Post => !!p)
          .map(p => ({
            ...p,
            view_count: postCounts[p.id]
          }))
          .slice(0, 5);
      }

      setStats({
        totalViews: totalViewsRes.count || 0,
        uniqueVisitors: uniqueSessionIds.size,
        totalPosts: totalPostsRes.count || 0,
        totalSubscribers: totalSubscribersRes.count || 0,
        viewsToday: viewsTodayRes.count || 0,
        topPosts: topPostsData,
        recentEvents: (recentEventsRes.data || []) as AnalyticsEvent[],
        allEvents: events,
        viewsByDay: last7Days,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, refetch: fetchStats };
}

export function useSubscribers() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubscribers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await supabase
        .from('newsletter_subscribers')
        .select('*')
        .order('subscribed_at', { ascending: false });
      setSubscribers((data || []) as NewsletterSubscriber[]);
    } catch (err) {
      console.error('Error fetching subscribers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  return { subscribers, loading, refetch: fetchSubscribers };
}

export function useTrendingPosts(limit: number = 5) {
  const [posts, setPosts] = useState<(Post & { calculated_views: number })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrendingPosts = useCallback(async () => {
    try {
      setLoading(true);
      const { data: countsData } = await supabase.rpc('get_post_view_counts');

      const counts = (countsData as any) || [];

      // Sort by view count and take top 'limit'
      const sortedCounts = (counts as any[])
        .sort((a: any, b: any) => (b.view_count || 0) - (a.view_count || 0))
        .slice(0, limit);

      const sortedPostIds = sortedCounts.map((c: any) => c.p_id);

      if (sortedPostIds.length === 0) {
        setPosts([]);
        return;
      }

      const { data: postsData } = await supabase
        .from('posts')
        .select('*')
        .in('id', sortedPostIds);

      const postsFetched = (postsData || []) as Post[];

      const postsWithViews = sortedPostIds
        .map((id: string) => {
          const postResult = postsFetched.find(p => p.id === id);
          if (postResult) {
            const countItem = sortedCounts.find((c: any) => c.p_id === id);
            return {
              ...postResult,
              calculated_views: countItem ? countItem.view_count : 0
            };
          }
          return null;
        })
        .filter((p: any): p is Post & { calculated_views: number } => p !== null);

      setPosts(postsWithViews);
    } catch (error) {
      console.error('Error fetching trending posts:', error);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchTrendingPosts();
  }, [fetchTrendingPosts]);

  return { posts, loading, refetch: fetchTrendingPosts };
}
