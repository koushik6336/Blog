import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Eye, User, ChevronLeft, Share2 } from 'lucide-react';
import { usePost, usePosts, useTrackPageView } from '../hooks/useData';
import { supabase } from '../lib/supabase';
import { MarkdownRenderer } from '../components/blog/MarkdownRenderer';
import { TableOfContents } from '../components/blog/TableOfContents';
import { ShareButtons } from '../components/blog/ShareButtons';
import { PostCard } from '../components/blog/PostCard';
import { Newsletter } from '../components/blog/Newsletter';
import { CourseCTA } from '../components/blog/CourseCTA';
import { LoadingPage } from '../components/ui/LoadingSpinner';
import { formatDate } from '../lib/utils';

export function PostPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { post, loading, error } = usePost(slug || '');
  const { posts: relatedPosts } = usePosts({
    categorySlug: post?.category?.slug,
    limit: 3,
  });

  const [viewCount, setViewCount] = useState(0);

  useTrackPageView(`/post/${slug}`, post?.id);

  // Fetch dynamic view count from analytics_events
  useEffect(() => {
    async function fetchViewCount() {
      if (!post?.id) return;

      const { data: countsData, error } = await supabase.rpc('get_post_view_counts');

      const postCount = (countsData as any)?.find((item: any) => item.p_id === post.id);

      if (!error && postCount) {
        setViewCount(postCount.view_count || 0);
      } else {
        // Fallback to static view_count for public users
        setViewCount(post.view_count || 0);
      }
    }

    fetchViewCount();
  }, [post?.id, post?.view_count]);

  useEffect(() => {
    if (post) {
      document.title = `${post.meta_title || post.title} - Ajak Cyber Academy `;

      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', post.meta_description || post.excerpt || '');
      }
    }
  }, [post]);

  if (loading) return <LoadingPage />;

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Post Not Found</h1>
          <p className="text-gray-600 mb-6">The article you're looking for doesn't exist.</p>
          <Link to="/blog" className="btn-primary">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const filteredRelated = relatedPosts.filter(p => p.id !== post.id).slice(0, 3);

  return (
    <article className="min-h-screen bg-[#f8f9fa]">
      {/* Cinematic Dark Header (Reverted to dark background) */}
      <header className="bg-[#0f172a] border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 text-center">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-white/50 hover:text-[#e31e24] mb-8 transition-colors group"
          >
            <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-medium">Back to articles</span>
          </button>

          {/* Category */}
          {post.category && (
            <div className="mb-6">
              <Link
                to={`/category/${post.category.slug}`}
                className="inline-block px-4 py-1.5 bg-[#e31e24] text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-[#e31e24]/20"
              >
                {post.category.name}
              </Link>
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-8 leading-tight tracking-tight max-w-4xl mx-auto">
            {post.title}
          </h1>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                {post.author_avatar ? (
                  <img
                    src={post.author_avatar}
                    alt={post.author_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <span className="font-semibold text-white/90">{post.author_name}</span>
            </div>
            <div className="h-4 w-px bg-white/10 hidden sm:block" />
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {post.published_at ? formatDate(post.published_at) : 'Draft'}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {post.reading_time} min read
            </span>
            <span className="flex items-center gap-2 text-[#e31e24]/90">
              <Eye className="w-4 h-4" />
              {viewCount.toLocaleString()} views
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pr-2 space-y-6 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
              {post.content && <TableOfContents content={post.content} />}
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Share2 className="w-3.5 h-3.5 text-[#e31e24]" />
                  Share Article
                </h4>
                <ShareButtons title={post.title} variant="sidebar" />
              </div>
            </div>
          </aside>

          {/* Article Content */}
          <main className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              {/* Featured image */}
              {post.featured_image && (
                <div className="w-full overflow-hidden">
                  <img src={post.featured_image} alt={post.title} className="w-full h-auto block" />
                </div>
              )}
              <div style={{ padding: '3rem 4rem' }}>
                {post.content && <MarkdownRenderer content={post.content} />}
                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-gray-100">
                    {post.tags.map(tag => (
                      <Link
                        key={tag.id}
                        to={`/tag/${tag.slug}`}
                        className="px-3 py-1.5 text-xs font-medium rounded-full bg-gray-100 text-gray-600 hover:bg-[#e31e24] hover:text-white transition-all"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                )}

                {/* End of article share */}
                <div className="mt-10 rounded-2xl bg-gradient-to-br from-[#0f172a] to-[#1e293b] p-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#e31e24]/10 border border-[#e31e24]/20 flex items-center justify-center mx-auto mb-4">
                    <Share2 className="w-5 h-5 text-[#e31e24]" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">Enjoyed this article?</h3>
                  <p className="text-white/50 text-sm mb-6">Help others discover it by sharing on your favourite platform.</p>
                  <ShareButtons title={post.title} variant="end" />
                </div>

                <CourseCTA />
              </div>
            </div>

            {/* Mobile Share */}
            <div className="lg:hidden mt-8">
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <ShareButtons title={post.title} />
              </div>
            </div>

            {/* Newsletter */}
            <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
              <Newsletter />
            </div>

            {/* Related Posts */}
            {filteredRelated.length > 0 && (
              <section className="mt-8">
                <h2 className="section-title">Related Articles</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRelated.map(relatedPost => (
                    <PostCard key={relatedPost.id} post={relatedPost} />
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </article>
  );
}
