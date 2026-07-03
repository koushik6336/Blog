import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search, Menu, X, ChevronDown, TrendingUp,
  AlertCircle
} from 'lucide-react';
import { useCategories, usePosts, useTrendingPosts } from '../../hooks/useData';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { categories } = useCategories();
  const { posts: latestPosts } = usePosts({ limit: 5 });
  const { posts: trendingPosts } = useTrendingPosts(4);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
  }, [location]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/blog?search=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  const breakingNews = latestPosts.length > 0
    ? latestPosts[0].title
    : 'Stay updated with the latest cybersecurity news and research';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#1a1a2e] shadow-lg">
      {/* Main Navbar Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0">
            <img
              src="https://ajakcyberacademy.com/wp-content/uploads/2026/01/Logo-Photoroom-1.png"
              alt="Ajak Cyber Academy"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold text-white tracking-tight whitespace-nowrap" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Ajak Cyber Academy
              </span>
              <span className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wider leading-none">
                E-learning & Cyber Security
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation */}
          <nav className="hidden lg:flex items-center px-4 h-full" ref={dropdownRef}>
            <Link
              to="/"
              className={`px-3 py-2 text-sm font-semibold transition-colors ${isActive('/') && location.pathname === '/'
                ? 'text-[#e31e24]'
                : 'text-gray-200 hover:text-white'
                }`}
            >
              Home
            </Link>

            <a
              href="https://ajakcyberacademy.com/courses/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-gray-200 hover:text-white transition-colors flex items-center"
            >
              Courses
              <span className="ml-1.5 px-1 py-0.5 bg-[#e31e24] text-[8px] font-black text-white rounded leading-none uppercase">New</span>
            </a>

            <Link
              to="/about"
              className={`px-3 py-2 text-sm font-semibold transition-colors ${isActive('/about') && location.pathname === '/about'
                ? 'text-[#e31e24]'
                : 'text-gray-200 hover:text-white'
                }`}
            >
              About
            </Link>

            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => setActiveDropdown('categories')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-2 text-sm font-semibold transition-colors ${activeDropdown === 'categories'
                  ? 'text-[#e31e24]'
                  : 'text-gray-200 hover:text-white'
                  }`}
              >
                Categories
                <ChevronDown className="w-4 h-4" />
              </button>

              {activeDropdown === 'categories' && (
                <div className="absolute top-full left-0 w-64 bg-white shadow-xl border border-gray-200 rounded-b-lg overflow-hidden z-50 mt-[-4px]">
                  {categories.map(category => (
                    <Link
                      key={category.id}
                      to={`/category/${category.slug}`}
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#e31e24] border-b border-gray-100 last:border-0 transition-colors"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* {categories.slice(0, 3).map(category => (
              <Link
                key={category.id}
                to={`/category/${category.slug}`}
                className={`px-3 py-2 text-sm font-semibold transition-colors ${isActive(`/category/${category.slug}`)
                  ? 'text-[#e31e24]'
                  : 'text-gray-200 hover:text-white'
                  }`}
              >
                {category.name}
              </Link>
            ))} */}

            <Link
              to="/tags"
              className={`px-3 py-2 text-sm font-semibold transition-colors ${isActive('/tags')
                ? 'text-[#e31e24]'
                : 'text-gray-200 hover:text-white'
                }`}
            >
              Tags
            </Link>
          </nav>

          {/* Right: Utilities */}
          <div className="flex items-center gap-2">
            {/* Desktop Search */}
            <div className="hidden lg:flex items-center" ref={searchRef}>
              {isSearchOpen ? (
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    placeholder="Search articles..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48 px-3 py-1.5 text-xs bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:border-[#e31e24] placeholder:text-gray-400"
                    autoFocus
                  />
                  <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2">
                    <Search className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-gray-300 hover:text-white transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Trending Dropdown */}
            <div
              className="hidden lg:block relative"
              onMouseEnter={() => setActiveDropdown('trending')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-semibold transition-colors ${activeDropdown === 'trending'
                  ? 'text-[#e31e24]'
                  : 'text-gray-200 hover:text-white'
                  }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Trending</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {activeDropdown === 'trending' && (
                <div className="absolute top-full right-0 w-80 bg-white shadow-xl border border-gray-200 rounded-b-lg overflow-hidden z-50 mt-[-4px]">
                  <div className="p-3 border-b border-gray-100 bg-gray-50">
                    <span className="text-[10px] font-bold text-[#e31e24] uppercase tracking-wider">Popular This Week</span>
                  </div>
                  {trendingPosts.length > 0 ? trendingPosts.map((post, index) => (
                    <Link
                      key={post.id}
                      to={`/post/${post.slug}`}
                      className="flex items-start gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors"
                    >
                      <span className="text-lg font-bold text-[#e31e24]/30">{index + 1}</span>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-medium text-gray-900 line-clamp-2 hover:text-[#e31e24]">
                          {post.title}
                        </h4>
                        <span className="text-[10px] text-gray-500 mt-1">{post.calculated_views} views</span>
                      </div>
                    </Link>
                  )) : (
                    <p className="p-4 text-xs text-gray-500">No trending posts yet</p>
                  )}
                </div>
              )}
            </div>

            {/* Desktop Admin Link */}
            {/* <Link to="/admin" className="hidden lg:block text-xs text-gray-300 hover:text-white ml-2 transition-colors">
              Admin
            </Link> */}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Breaking News Ticker Section */}
      <div className="bg-[#e31e24] text-white overflow-hidden shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-8">
            <span className="flex items-center gap-1.5 px-3 py-0.5 bg-white text-[#e31e24] font-black text-[10px] uppercase shrink-0">
              <AlertCircle className="w-3 h-3" />
              Breaking
            </span>
            <div className="ml-3 overflow-hidden whitespace-nowrap">
              <Link to={latestPosts[0] ? `/post/${latestPosts[0].slug}` : '/blog'}
                className="text-xs font-medium hover:underline animate-scroll inline-block">
                {breakingNews}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Content */}
      {isMenuOpen && (
        <div className="lg:hidden bg-[#1a1a2e] border-t border-white/10 shadow-2xl">
          <div className="px-4 py-4 max-h-[80vh] overflow-y-auto">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="relative mb-4">
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pr-10 text-sm bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:border-[#e31e24] placeholder:text-gray-400"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">
                <Search className="w-5 h-5 text-gray-400" />
              </button>
            </form>

            <Link
              to="/"
              onClick={() => setIsMenuOpen(false)}
              className={`block px-4 py-3 text-sm font-semibold rounded-lg mb-1 transition-colors ${isActive('/') && location.pathname === '/'
                ? 'bg-[#e31e24] text-white'
                : 'text-gray-200 hover:bg-white/5'
                }`}
            >
              Home
            </Link>

            <a
              href="https://ajakcyberacademy.com/courses/"
              target="_blank"
              onClick={() => setIsMenuOpen(false)}
              className="px-4 py-3 text-sm font-semibold text-gray-200 hover:bg-white/5 rounded-lg mb-1 transition-colors flex items-center justify-between"
            >
              Courses
              <span className="px-1.5 py-0.5 bg-[#e31e24] text-[9px] font-black text-white rounded uppercase tracking-tighter">New</span>
            </a>

            <div className="py-2 border-t border-white/10 mt-2">
              <span className="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Categories</span>
              {categories.map(category => (
                <Link
                  key={category.id}
                  to={`/category/${category.slug}`}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive(`/category/${category.slug}`)
                    ? 'bg-[#e31e24] text-white'
                    : 'text-gray-200 hover:bg-white/5'
                    }`}
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <div className="py-2 border-t border-white/10">
              <Link
                to="/tags"
                onClick={() => setIsMenuOpen(false)}
                className={`block px-4 py-3 text-sm font-semibold rounded-lg transition-colors ${isActive('/tags')
                  ? 'bg-[#e31e24] text-white'
                  : 'text-gray-200 hover:bg-white/5'
                  }`}
              >
                All Tags
              </Link>
              {/* <Link
                to="/admin"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-3 text-sm font-semibold text-gray-400 hover:text-white transition-colors"
              >
                Admin Panel
              </Link> */}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
