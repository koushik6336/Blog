import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Twitter, Linkedin, Youtube, Instagram,
  Mail, Phone, MapPin, ArrowRight, Loader2
} from 'lucide-react';
import { useCategories } from '../../hooks/useData';
import { supabase } from '../../lib/supabase';
import mediumIcon from '../../medium.png';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { categories } = useCategories();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: email.trim().toLowerCase() } as never);

      if (error) {
        if (error.code === '23505') {
          setStatus('success');
        } else {
          throw error;
        }
      } else {
        setStatus('success');
        setEmail('');
      }
    } catch {
      setStatus('error');
    }
  };

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ];

  return (
    <footer className="bg-[#1a1a2e] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-5">
              <img
                src="https://ajakcyberacademy.com/wp-content/uploads/2026/01/Logo-Photoroom-1.png"
                alt="Logo"
                className="w-10 h-10 object-contain"
              />
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight">Ajak Cyber Academy </span>
                <span className="text-xs text-gray-400 uppercase tracking-wider"> E-learning & Cyber Security</span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Your trusted source for cybersecurity news, vulnerability research, and security insights.
            </p>
            <div className="flex items-center gap-2">
              <a
                href="https://www.instagram.com/ajak_cybersecurity_official/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-[#e31e24] rounded-lg transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://x.com/AjakCyberacdemy"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-[#e31e24] rounded-lg transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/company/ajakcyberacademy/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-[#e31e24] rounded-lg transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://www.youtube.com/@ajakcybersecurity23"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-[#e31e24] rounded-lg transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="https://ajakcybersecurity.medium.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-[#e31e24] rounded-lg transition-colors"
              >
                <img src={mediumIcon} alt="Medium" className="w-4 h-4 brightness-0 invert" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-5 pb-2 border-b-2 border-[#e31e24]">Categories</h3>
            <ul className="space-y-3">
              {categories.map(category => (
                <li key={category.id}>
                  <Link
                    to={`/category/${category.slug}`}
                    className="text-gray-400 hover:text-[#e31e24] text-sm transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e31e24] opacity-0 group-hover:opacity-100 transition-opacity" />
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-5 pb-2 border-b-2 border-[#e31e24]">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map(link => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-[#e31e24] text-sm transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e31e24] opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-5 pb-2 border-b-2 border-[#e31e24]">Newsletter</h3>
            <p className="text-gray-400 text-sm mb-4">
              Subscribe to get the latest security news and research in your inbox.
            </p>
            {status === 'success' ? (
              <div className="px-4 py-3 bg-green-500/20 text-green-400 text-sm rounded-lg">
                Thanks for subscribing!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#e31e24] text-sm"
                    required
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#e31e24] hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {status === 'error' && (
                  <p className="text-red-400 text-xs">Something went wrong. Please try again.</p>
                )}
              </form>
            )}

            <div className="mt-6 space-y-2">
              <a href="mailto:admin@ajakcyberacademy.com" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
                <Mail className="w-4 h-4 text-[#e31e24]" />
                admin@ajakcyberacademy.com
              </a>
              <a href="tel:+1234567890" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
                <Phone className="w-4 h-4 text-[#e31e24]" />
                +91 9363101018
              </a>
              <span className="flex items-center gap-2 text-gray-400 text-sm">
                <MapPin className="w-4 h-4 text-[#e31e24]" />
                Chennai, Tamil Nadu, India
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              &copy; {currentYear} Ajak Cyber Academy . All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <Link to="/privacy" className="text-gray-500 hover:text-white transition-colors">
                Privacy
              </Link>
              <Link to="/terms" className="text-gray-500 hover:text-white transition-colors">
                Terms
              </Link>
              <a href="/sitemap.xml" target="_blank" className="text-gray-500 hover:text-white transition-colors">
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
