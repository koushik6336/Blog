import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Hash, ChevronRight } from 'lucide-react';
import { useTags, useTrackPageView } from '../hooks/useData';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function TagsPage() {
  const { tags, loading } = useTags();

  useTrackPageView('/tags');

  useEffect(() => {
    document.title = 'Tags - Ajak Cyber Academy ';
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
          <div className="w-16 h-16 rounded-2xl bg-[#e31e24]/10 flex items-center justify-center mx-auto mb-6">
            <Hash className="w-8 h-8 text-[#e31e24]" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            All Tags
          </h1>
          <p className="text-gray-600">
            Browse articles by topic - {tags.length} tags available
          </p>
        </header>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : tags.length > 0 ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {tags.map(tag => (
              <Link
                key={tag.id}
                to={`/tag/${tag.slug}`}
                className="group bg-white rounded-lg border border-gray-200 p-5 flex items-center justify-between hover:border-[#e31e24] hover:shadow-md transition-all"
              >
                <span className="text-gray-900 font-medium group-hover:text-[#e31e24] transition-colors">
                  #{tag.name}
                </span>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#e31e24] group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500">No tags yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
