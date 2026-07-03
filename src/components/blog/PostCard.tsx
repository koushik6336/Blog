import { Link } from 'react-router-dom';
import { Clock, Eye, Calendar, ArrowRight, User } from 'lucide-react';
import type { PostWithRelations } from '../../types/database';
import { formatDate, truncateText } from '../../lib/utils';

interface PostCardProps {
  post: PostWithRelations;
  variant?: 'default' | 'featured' | 'compact' | 'horizontal' | 'list';
}

export function PostCard({ post, variant = 'default' }: PostCardProps) {
  if (variant === 'featured') {
    return (
      <Link to={`/post/${post.slug}`} className="group block">
        <article className="relative rounded-lg overflow-hidden bg-white border border-gray-200 hover:shadow-lg transition-all duration-300">
          <div className="aspect-[16/9] relative overflow-hidden">
            {post.featured_image ? (
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <div className="text-6xl text-gray-300">{'</>'}</div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            {post.is_featured && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-[#e31e24] text-white text-xs font-bold uppercase rounded">
                Featured
              </div>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6">
            {post.category && (
              <span className="inline-block px-3 py-1 bg-[#e31e24] text-white text-xs font-bold uppercase rounded mb-3">
                {post.category.name}
              </span>
            )}
            <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-gray-200 transition-colors line-clamp-2">
              {post.title}
            </h2>
            <p className="text-gray-300 text-sm mb-4 line-clamp-2">
              {truncateText(post.excerpt || '', 150)}
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {post.published_at ? formatDate(post.published_at) : 'Draft'}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {post.reading_time} min read
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                {(post.view_count || 0).toLocaleString()}
              </span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link to={`/post/${post.slug}`} className="group block">
        <article className="flex flex-col sm:flex-row gap-4 bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-all">
          {post.featured_image && (
            <div className="w-full sm:w-48 h-48 sm:h-36 flex-shrink-0 overflow-hidden">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
          <div className="flex-1 p-4 sm:py-4 sm:pr-4 sm:pl-0">
            {post.category && (
              <span className="inline-block px-2 py-0.5 bg-[#e31e24] text-white text-[10px] font-bold uppercase rounded mb-2">
                {post.category.name}
              </span>
            )}
            <h3 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-[#e31e24] transition-colors line-clamp-2 mb-2">
              {post.title}
            </h3>
            <p className="text-gray-600 text-sm line-clamp-2 mb-3 leading-relaxed">
              {truncateText(post.excerpt || '', 100)}
            </p>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {post.reading_time} min
                </span>
                <span>{post.published_at ? formatDate(post.published_at) : 'Draft'}</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#e31e24] sm:hidden" />
            </div>
          </div>
        </article>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link to={`/post/${post.slug}`} className="group block">
        <article className="flex gap-4 py-4 border-b border-gray-100 last:border-0">
          {post.featured_image && (
            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 group-hover:text-[#e31e24] transition-colors line-clamp-2 text-sm mb-1">
              {post.title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>{post.published_at ? formatDate(post.published_at) : 'Draft'}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span>{post.reading_time} min read</span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  if (variant === 'list') {
    return (
      <Link to={`/post/${post.slug}`} className="group block">
        <article className="flex gap-5 py-5 border-b border-gray-200 last:border-0">
          {post.featured_image && (
            <div className="w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            {post.category && (
              <span className="text-[#e31e24] text-xs font-semibold uppercase">
                {post.category.name}
              </span>
            )}
            <h3 className="font-bold text-gray-900 group-hover:text-[#e31e24] transition-colors line-clamp-2 mt-1 mb-2">
              {post.title}
            </h3>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {post.author_name}
              </span>
              <span>{post.published_at ? formatDate(post.published_at) : 'Draft'}</span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link to={`/post/${post.slug}`} className="group block h-full">
      <article className="h-full flex flex-col rounded-lg overflow-hidden bg-white border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="aspect-[16/10] relative overflow-hidden">
          {post.featured_image ? (
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <div className="text-4xl text-gray-300">{'{ }'}</div>
            </div>
          )}
          {post.category && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#e31e24] text-white text-xs font-bold uppercase rounded">
              {post.category.name}
            </span>
          )}
        </div>
        <div className="flex-1 flex flex-col p-5">
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#e31e24] transition-colors mb-2 line-clamp-2">
            {post.title}
          </h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">
            {truncateText(post.excerpt || '', 120)}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {post.reading_time} min
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {(post.view_count || 0).toLocaleString()}
              </span>
            </div>
            <span className="flex items-center gap-1 text-[#e31e24] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
              Read <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
