import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X, Grid, List } from 'lucide-react';
import { usePosts, useCategories, useTags, useTrackPageView } from '../hooks/useData';
import { PostCard } from '../components/blog/PostCard';
import { TagCloud } from '../components/blog/TagCloud';
import { Newsletter } from '../components/blog/Newsletter';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function BlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { posts, loading } = usePosts({
    categorySlug: selectedCategory || undefined,
    searchQuery: searchQuery || undefined,
  });
  const { categories } = useCategories();
  const { tags } = useTags();

  useTrackPageView('/blog');

  useEffect(() => {
    document.title = 'All Articles - Ajak Cyber Academy ';
  }, []);

  useEffect(() => {
    const search = searchParams.get('search');
    if (search) setSearchQuery(search);
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery) {
      setSearchParams({ search: searchQuery });
    } else {
      setSearchParams({});
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setSearchParams({});
  };

  const hasFilters = searchQuery || selectedCategory;

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Articles</h1>
          <p className="text-gray-600">
            Browse our complete collection of cybersecurity articles, research, and tutorials.
          </p>
        </div>

        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          <aside className="hidden lg:block">
            <div className="sticky top-48 space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-[#e31e24]">
                  <Filter className="w-5 h-5 text-[#e31e24]" />
                  Categories
                </h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!selectedCategory
                      ? 'bg-[#e31e24] text-white'
                      : 'text-gray-600 hover:text-[#e31e24] hover:bg-gray-50'
                      }`}
                  >
                    All Posts
                  </button>
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCategory === category.slug
                        ? 'bg-[#e31e24] text-white'
                        : 'text-gray-600 hover:text-[#e31e24] hover:bg-gray-50'
                        }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              <TagCloud tags={tags} />

              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <Newsletter />
              </div>
            </div>
          </aside>

          <main className="lg:col-span-3">
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <form onSubmit={handleSearch} className="flex-1">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search articles..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-[#e31e24] focus:ring-1 focus:ring-[#e31e24] text-sm"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                </form>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-colors ${viewMode === 'grid'
                      ? 'bg-[#e31e24] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    <Grid className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${viewMode === 'list'
                      ? 'bg-[#e31e24] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {hasFilters && (
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-500">Active filters:</span>
                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                      Search: {searchQuery}
                    </span>
                  )}
                  {selectedCategory && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                      Category: {categories.find(c => c.slug === selectedCategory)?.name}
                    </span>
                  )}
                  <button
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 px-3 py-1 text-[#e31e24] text-sm hover:bg-[#e31e24]/10 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Clear all
                  </button>
                </div>
              )}
            </div>

            <div className="lg:hidden mb-6 flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(
                    selectedCategory === category.slug ? null : category.slug
                  )}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === category.slug
                    ? 'bg-[#e31e24] text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-[#e31e24] hover:text-[#e31e24]'
                    }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : posts.length > 0 ? (
              viewMode === 'grid' ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {posts.map(post => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map(post => (
                    <PostCard key={post.id} post={post} variant="horizontal" />
                  ))}
                </div>
              )
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500 mb-4">
                  {hasFilters
                    ? 'No posts match your filters.'
                    : 'No posts published yet.'}
                </p>
                {hasFilters && (
                  <button onClick={clearFilters} className="btn-primary">
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
