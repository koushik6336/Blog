import { Link } from 'react-router-dom';
import { Tag as TagIcon } from 'lucide-react';
import type { Tag } from '../../types/database';

interface TagCloudProps {
  tags: Tag[];
  selectedTag?: string;
}

export function TagCloud({ tags, selectedTag }: TagCloudProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-[#e31e24]">
        <TagIcon className="w-5 h-5 text-[#e31e24]" />
        Tags
      </h3>
      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <Link
            key={tag.id}
            to={`/tag/${tag.slug}`}
            className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
              selectedTag === tag.slug
                ? 'bg-[#e31e24] text-white font-medium'
                : 'bg-gray-100 text-gray-600 hover:bg-[#e31e24] hover:text-white'
            }`}
          >
            #{tag.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
