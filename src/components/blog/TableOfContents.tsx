import { useState, useEffect } from 'react';
import { List, ChevronRight } from 'lucide-react';

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
}

export function TableOfContents({ content }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('');
  const [toc, setToc] = useState<TOCItem[]>([]);

  useEffect(() => {
    const headings = content.match(/^#{1,3}\s+.+$/gm) || [];
    const items = headings.map((heading, index) => {
      const level = (heading.match(/^#+/) || [''])[0].length;
      const text = heading.replace(/^#+\s+/, '');
      const id = `heading-${index}-${text.toLowerCase().replace(/[^\w]+/g, '-')}`;
      return { id, text, level };
    });
    setToc(items);
  }, [content]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -80% 0px' }
    );

    toc.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [toc]);

  // Auto-scroll TOC into view when active heading changes
  useEffect(() => {
    if (activeId) {
      const activeElement = document.getElementById(`toc-${activeId}`);
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest'
        });
      }
    }
  }, [activeId]);

  if (toc.length < 3) return null;

  return (
    <nav className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
      <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-[#e31e24]">
        <List className="w-5 h-5 text-[#e31e24]" />
        Table of Contents
      </h3>
      <ul className="space-y-1 max-h-[60vh] overflow-y-auto pr-2 scroll-smooth scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        {toc.map((item) => (
          <li
            key={item.id}
            id={`toc-${item.id}`}
            style={{ paddingLeft: `${(item.level - 1) * 12}px` }}
          >
            <button
              onClick={() => {
                const element = document.getElementById(item.id);
                if (element) {
                  const offset = 100; // Account for fixed headers
                  const elementPosition = element.getBoundingClientRect().top;
                  const offsetPosition = elementPosition + window.pageYOffset - offset;

                  window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                  });
                }
              }}
              className={`flex items-center gap-2 w-full text-left py-1.5 text-sm rounded transition-colors ${activeId === item.id
                ? 'text-[#e31e24] font-medium bg-[#e31e24]/5'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
            >
              <ChevronRight
                className={`w-3 h-3 transition-transform shrink-0 ${activeId === item.id ? 'rotate-90' : ''
                  }`}
              />
              <span className="line-clamp-2">{item.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
