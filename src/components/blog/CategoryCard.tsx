import { Link } from 'react-router-dom';
import { Shield, Bug, Search, ChevronRight } from 'lucide-react';
import type { Category } from '../../types/database';

interface CategoryCardProps {
  category: Category;
  postCount?: number;
}

const iconMap: Record<string, React.ReactNode> = {
  Shield: <Shield className="w-8 h-8" />,
  Bug: <Bug className="w-8 h-8" />,
  Search: <Search className="w-8 h-8" />,
};

export function CategoryCard({ category, postCount = 0 }: CategoryCardProps) {
  const Icon = iconMap[category.icon] || <Shield className="w-8 h-8" />;

  return (
    <Link to={`/category/${category.slug}`} className="group block">
      <article
        className="relative p-6 rounded-xl border transition-all duration-300 overflow-hidden"
        style={{
          backgroundColor: `${category.color}08`,
          borderColor: `${category.color}30`,
        }}
      >
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${category.color}15 0%, transparent 70%)`,
          }}
        />
        <div className="relative">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
            style={{
              backgroundColor: `${category.color}20`,
              color: category.color,
            }}
          >
            {Icon}
          </div>
          <h3
            className="text-xl font-bold mb-2 transition-colors"
            style={{ color: category.color }}
          >
            {category.name}
          </h3>
          <p className="text-[#a1a1aa] text-sm mb-4 line-clamp-2">
            {category.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#71717a]">
              {postCount} {postCount === 1 ? 'post' : 'posts'}
            </span>
            <span
              className="flex items-center gap-1 text-sm font-medium opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0"
              style={{ color: category.color }}
            >
              Explore <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
