import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Tag } from 'lucide-react';
import { usePosts, useCategories, useTags, useTrackPageView } from '../hooks/useData';
import { PostCard } from '../components/blog/PostCard';
import { TrendingCarousel } from '../components/blog/TrendingCarousel';
import { Newsletter } from '../components/blog/Newsletter';
import { FeaturedCourseSection } from '../components/blog/FeaturedCourseSection';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';


export function HomePage() {
  const { posts: featuredPosts, loading: loadingFeatured } = usePosts({ featured: true, limit: 5 });
  const { posts: recentPosts, loading: loadingRecent } = usePosts({ limit: 12 });
  const { categories } = useCategories();
  const { tags } = useTags();

  useTrackPageView('/');

  useEffect(() => {
    document.title = 'Ajak  E-learning & Cyber Security - Cybersecurity News & Research';
  }, []);

  const mainPosts = useMemo(() => recentPosts.slice(0, 6), [recentPosts]);
  const trendingFallback = useMemo(() => recentPosts.slice(0, 5), [recentPosts]);


  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loadingFeatured ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : featuredPosts.length > 0 ? (
          <TrendingCarousel posts={featuredPosts} />
        ) : recentPosts.length > 0 ? (
          <TrendingCarousel posts={trendingFallback} />
        ) : null}

        <FeaturedCourseSection />

        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            <div className="mb-8">
              <h2 className="section-title flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#e31e24]" />
                Latest Articles
              </h2>
            </div>

            {loadingRecent ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : mainPosts.length > 0 ? (
              <div className="space-y-6">
                {mainPosts.map(post => (
                  <PostCard key={post.id} post={post} variant="horizontal" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500">No posts yet. Check back soon!</p>
              </div>
            )}

            <div className="mt-8 text-center">
              <Link to="/blog" className="btn-primary inline-flex items-center gap-2">
                View All Articles
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>

            {categories.length > 0 && (
              <section className="mt-8 md:mt-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center gap-2 border-l-4 border-[#e31e24] pl-3 uppercase tracking-tight">
                    Browse Categories
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
                  {categories.map(category => (
                    <Link
                      key={category.id}
                      to={`/category/${category.slug}`}
                      className="group relative overflow-hidden rounded-xl aspect-[4/3] sm:aspect-auto sm:h-32 shadow-sm"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] to-[#2d2d44]" />
                      <div className="absolute inset-0 bg-[#e31e24]/0 group-hover:bg-[#e31e24]/90 transition-all duration-300" />
                      <div className="relative h-full flex flex-col items-center justify-center p-3 sm:p-4 text-center">
                        <h3 className="text-sm sm:text-lg font-bold text-white mb-1 group-hover:scale-110 transition-transform">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="text-white/70 text-[10px] sm:text-xs line-clamp-1 sm:line-clamp-2 hidden xs:block">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="mt-8 lg:mt-0">

            <div className="sidebar-widget">
              <h3 className="sidebar-widget-title">
                <Tag className="w-5 h-5 text-[#e31e24]" />
                Popular Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.slice(0, 15).map(tag => (
                  <Link
                    key={tag.id}
                    to={`/tag/${tag.slug}`}
                    className="tag-badge"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
              {tags.length > 15 && (
                <Link to="/tags" className="read-more-link mt-4 inline-block">
                  View all tags <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            <div className="sidebar-widget">
              <Newsletter />
            </div>

            <div className="sidebar-widget">
              <h3 className="sidebar-widget-title">Categories</h3>
              <ul className="space-y-2">
                {categories.map(category => (
                  <li key={category.id}>
                    <Link
                      to={`/category/${category.slug}`}
                      className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <span className="text-sm text-gray-700 group-hover:text-[#e31e24]">
                        {category.name}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#e31e24]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {recentPosts.length > 6 && (
          <section className="mt-12">
            <h2 className="section-title">More Articles</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentPosts.slice(6, 10).map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
