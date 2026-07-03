import { useState } from 'react';
import { Twitter, Linkedin, Facebook, Link2, Check } from 'lucide-react';

interface ShareButtonsProps {
  title: string;
  url?: string;
  variant?: 'sidebar' | 'inline' | 'end';
}

export function ShareButtons({ title, url, variant = 'inline' }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || window.location.href;
  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const platforms = [
    {
      label: 'Twitter',
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      hoverBg: 'hover:bg-[#1DA1F2]',
      textColor: 'text-[#1DA1F2]',
      borderColor: 'border-[#1DA1F2]/30',
      bgColor: 'bg-[#1DA1F2]/10',
    },
    {
      label: 'Facebook',
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      hoverBg: 'hover:bg-[#4267B2]',
      textColor: 'text-[#4267B2]',
      borderColor: 'border-[#4267B2]/30',
      bgColor: 'bg-[#4267B2]/10',
    },
    {
      label: 'LinkedIn',
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      hoverBg: 'hover:bg-[#0077b5]',
      textColor: 'text-[#0077b5]',
      borderColor: 'border-[#0077b5]/30',
      bgColor: 'bg-[#0077b5]/10',
    },
  ];

  // ── Sidebar: vertical stacked with labels ──
  if (variant === 'sidebar') {
    return (
      <div className="flex flex-col gap-2">
        {platforms.map(({ label, icon: Icon, href, hoverBg, textColor }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border border-gray-100 text-gray-700 text-sm font-medium ${hoverBg} hover:text-white hover:border-transparent transition-all duration-200 group`}
          >
            <Icon className={`w-4 h-4 ${textColor} group-hover:text-white flex-shrink-0`} />
            <span>Share on {label}</span>
          </a>
        ))}
        <button
          onClick={handleCopy}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all duration-200 ${
            copied
              ? 'bg-green-500 text-white border-green-500'
              : 'border-gray-100 text-gray-700 hover:bg-gray-100 hover:border-gray-200'
          }`}
        >
          {copied ? <Check className="w-4 h-4 flex-shrink-0" /> : <Link2 className="w-4 h-4 flex-shrink-0 text-gray-500" />}
          <span>{copied ? 'Link copied!' : 'Copy link'}</span>
        </button>
      </div>
    );
  }

  // ── End of article: pill buttons with brand colors on dark bg ──
  if (variant === 'end') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3">
        {platforms.map(({ label, icon: Icon, href, hoverBg, textColor, borderColor, bgColor }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full border ${borderColor} ${bgColor} ${textColor} text-sm font-semibold ${hoverBg} hover:text-white hover:border-transparent transition-all duration-200`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </a>
        ))}
        <button
          onClick={handleCopy}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-semibold transition-all duration-200 ${
            copied
              ? 'bg-green-500 text-white border-green-500'
              : 'border-white/20 bg-white/5 text-white/70 hover:bg-white hover:text-gray-900 hover:border-white'
          }`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>
    );
  }

  // ── Inline / mobile: compact icon row ──
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500 mr-1">Share:</span>
      {platforms.map(({ label, icon: Icon, href, textColor, hoverBg }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`p-2 rounded-lg border border-gray-100 ${textColor} ${hoverBg} hover:text-white hover:border-transparent transition-all duration-200`}
          aria-label={`Share on ${label}`}
        >
          <Icon className="w-5 h-5" />
        </a>
      ))}
      <button
        onClick={handleCopy}
        className={`p-2 rounded-lg border transition-all duration-200 ${
          copied
            ? 'bg-green-500 text-white border-green-500'
            : 'border-gray-100 text-gray-500 hover:bg-[#e31e24] hover:text-white hover:border-[#e31e24]'
        }`}
        aria-label="Copy link"
      >
        {copied ? <Check className="w-5 h-5" /> : <Link2 className="w-5 h-5" />}
      </button>
    </div>
  );
}
