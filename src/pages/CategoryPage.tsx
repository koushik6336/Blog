import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Shield, Bug, Search, Folder } from 'lucide-react';
import { usePosts, useCategories, useTrackPageView } from '../hooks/useData';
import { PostCard } from '../components/blog/PostCard';
import { Newsletter } from '../components/blog/Newsletter';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const iconMap: Record<string, React.ReactNode> = {
  Shield: <Shield className="w-8 h-8" />,
  Bug: <Bug className="w-8 h-8" />,
  Search: <Search className="w-8 h-8" />,
};

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { posts, loading } = usePosts({ categorySlug: slug });
  const { categories } = useCategories();

  const category = categories.find(c => c.slug === slug);

  useTrackPageView(`/category/${slug}`);

  useEffect(() => {
    if (category) {
      document.title = `${category.name} - Ajak Cyber Academy `;
    }
  }, [category]);

  const Icon = category?.icon ? iconMap[category.icon] : <Folder className="w-8 h-8" />;

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#e31e24] mb-6 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          All Posts
        </Link>

        {category && (
          <header className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: `${category.color || '#e31e24'}15`,
                  color: category.color || '#e31e24',
                }}
              >
                {Icon}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {category.name}
                </h1>
                <p className="text-gray-600">
                  {category.description || `All articles in the ${category.name} category`}
                </p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                {posts.length} {posts.length === 1 ? 'article' : 'articles'}
              </span>
            </div>
          </header>
        )}

        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <main className="lg:col-span-2">
            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : posts.length > 0 ? (
              <div className="space-y-6">
                {posts.map(post => (
                  <PostCard key={post.id} post={post} variant="horizontal" />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500 mb-4">
                  No posts in this category yet.
                </p>
                <Link to="/blog" className="btn-primary">
                  Browse All Posts
                </Link>
              </div>
            )}
          </main>

          <aside className="mt-8 lg:mt-0">
            <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-[#e31e24]">
                All Categories
              </h3>
              <div className="space-y-2">
                {categories.map(cat => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className={`block px-3 py-2 rounded-lg text-sm transition-colors ${cat.slug === slug
                      ? 'bg-[#e31e24] text-white'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-[#e31e24]'
                      }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <Newsletter />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
