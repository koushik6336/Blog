import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock, Eye } from 'lucide-react';
import type { PostWithRelations } from '../../types/database';
import { formatDate } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

interface TrendingCarouselProps {
  posts: PostWithRelations[];
}

export function TrendingCarousel({ posts }: TrendingCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});

  const featuredPosts = useMemo(() => posts.slice(0, 5), [posts]);

  // Fetch dynamic view counts from analytics_events
  useEffect(() => {
    async function fetchViewCounts() {
      if (featuredPosts.length === 0) return;

      // Start with static view_counts from the posts
      const initialCounts: Record<string, number> = {};
      featuredPosts.forEach(p => {
        initialCounts[p.id] = p.view_count || 0;
      });
      setViewCounts(initialCounts);

      const postIds = featuredPosts.map(p => p.id);

      // Use the security definer function to get counts bypassing RLS
      const { data: countsData, error } = await supabase.rpc('get_post_view_counts');

      if (!error && countsData) {
        const counts: Record<string, number> = {};
        (countsData as any).forEach((item: any) => {
          if (postIds.includes(item.p_id)) {
            counts[item.p_id] = item.view_count || 0;
          }
        });

        // Merge dynamic counts if available
        setViewCounts(prev => ({ ...prev, ...counts }));
      }
    }

    fetchViewCounts();
  }, [featuredPosts]);

  useEffect(() => {
    if (!isAutoPlaying || featuredPosts.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredPosts.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, featuredPosts.length]);

  if (featuredPosts.length === 0) {
    return null;
  }

  const goToPrevious = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => (prev - 1 + featuredPosts.length) % featuredPosts.length);
  };

  const goToNext = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => (prev + 1) % featuredPosts.length);
  };

  const mainPost = featuredPosts[currentIndex];
  const sidebarPosts = featuredPosts.filter((_, i) => i !== currentIndex).slice(0, 3);

  // Helper to get view count
  const getViewCount = (postId: string) => viewCounts[postId] || 0;

  return (
    <section className="mb-10">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 relative group">
          <Link to={`/post/${mainPost.slug}`} className="block relative aspect-[16/10] overflow-hidden rounded-lg">
            <img
              src={mainPost.featured_image || 'https://images.pexels.com/photos/5380642/pexels-photo-5380642.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'}
              alt={mainPost.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6">
              {mainPost.category && (
                <span className="inline-block px-3 py-1 bg-[#e31e24] text-white text-xs font-bold uppercase rounded mb-3">
                  {mainPost.category.name}
                </span>
              )}
              <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3 leading-tight hover:text-gray-200 transition-colors">
                {mainPost.title}
              </h2>
              {mainPost.excerpt && (
                <p className="text-gray-300 text-sm mb-4 line-clamp-2 hidden sm:block">
                  {mainPost.excerpt}
                </p>
              )}
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {mainPost.published_at ? formatDate(mainPost.published_at) : 'Draft'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  {getViewCount(mainPost.id).toLocaleString()} views
                </span>
              </div>
            </div>
          </Link>

          {featuredPosts.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="w-5 h-5 text-gray-800" />
              </button>
              <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="w-5 h-5 text-gray-800" />
              </button>

              <div className="right-6 flex items-center gap-2 absolute bottom-[5%] ">
                {featuredPosts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setCurrentIndex(index);
                    }}
                    className={`w-2.5 h-2.5 rounded-full transition-all  ${index === currentIndex
                      ? 'bg-[#e31e24] w-6'
                      : 'bg-white/50 hover:bg-white/80'
                      }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Trending Sidebar */}
        <div className="hidden lg:flex flex-col">
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <span className="w-1 h-6 bg-[#e31e24] rounded-full"></span>
            <h3 className="text-lg font-bold text-[#1a1a2e]">Trending Now</h3>
          </div>

          {/* Trending Items */}
          <div className="flex flex-col gap-3 flex-1">
            {sidebarPosts.map((post, index) => (
              <Link
                key={post.id}
                to={`/post/${post.slug}`}
                className="group flex gap-3 p-3 bg-white rounded-lg border border-gray-100 hover:border-[#e31e24]/30 hover:shadow-md transition-all duration-300"
              >
                {/* Thumbnail */}
                <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden">
                  <img
                    src={post.featured_image || 'https://images.pexels.com/photos/5380642/pexels-photo-5380642.jpeg?auto=compress&cs=tinysrgb&w=300'}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  {/* Number Badge */}
                  <span className="absolute top-1 left-1 w-5 h-5 bg-[#e31e24] text-white text-xs font-bold rounded flex items-center justify-center">
                    {index + 1}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  {/* Category */}
                  {post.category && (
                    <span className="text-[10px] font-semibold text-[#e31e24] uppercase tracking-wide mb-1">
                      {post.category.name}
                    </span>
                  )}
                  {/* Title */}
                  <h4 className="text-sm font-semibold text-[#1a1a2e] line-clamp-2 group-hover:text-[#e31e24] transition-colors leading-snug">
                    {post.title}
                  </h4>
                  {/* Date */}
                  <span className="text-[11px] text-gray-400 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.published_at ? formatDate(post.published_at) : 'Draft'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
