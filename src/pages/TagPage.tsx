import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Hash } from 'lucide-react';
import { usePosts, useTags, useTrackPageView } from '../hooks/useData';
import { PostCard } from '../components/blog/PostCard';
import { TagCloud } from '../components/blog/TagCloud';
import { Newsletter } from '../components/blog/Newsletter';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function TagPage() {
  const { slug } = useParams<{ slug: string }>();
  const { posts, loading } = usePosts({ tagSlug: slug });
  const { tags } = useTags();

  const tag = tags.find(t => t.slug === slug);

  useTrackPageView(`/tag/${slug}`);

  useEffect(() => {
    if (tag) {
      document.title = `#${tag.name} - Ajak Cyber Academy `;
    }
  }, [tag]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/tags"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#e31e24] mb-6 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          All Tags
        </Link>

        <header className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#e31e24]/10 flex items-center justify-center">
              <Hash className="w-7 h-7 text-[#e31e24]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                #{tag?.name || slug}
              </h1>
              <p className="text-gray-600">
                {posts.length} {posts.length === 1 ? 'article' : 'articles'} tagged with #{tag?.name || slug}
              </p>
            </div>
          </div>
        </header>

        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          <aside className="hidden lg:block">
            <div className="sticky top-48 space-y-6">
              <TagCloud tags={tags} selectedTag={slug} />
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <Newsletter />
              </div>
            </div>
          </aside>

          <main className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : posts.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {posts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-500 mb-4">
                  No posts with this tag yet.
                </p>
                <Link to="/blog" className="btn-primary">
                  Browse All Posts
                </Link>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
