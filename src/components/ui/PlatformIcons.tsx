import React from 'react';
import {
  Rocket,
  Globe,
  MessageSquare,
  Video,
  Code2,
  CreditCard,
  BarChart3,
  Hash,
  Sparkles,
  Mail,
  Users,
  Search,
  Megaphone,
  TrendingUp,
} from 'lucide-react';

export function PlatformBadgeIcon({
  logoKey,
  className = 'h-5 w-5',
}: {
  logoKey: string;
  className?: string;
}) {
  switch (logoKey) {
    case 'product-hunt':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#DA552F" />
          <path
            d="M13.2 13.5H10.5V9H13.2C14.5 9 15.5 10 15.5 11.25C15.5 12.5 14.5 13.5 13.2 13.5ZM13.2 7H8.5V17H10.5V15.5H13.2C15.5 15.5 17.5 13.6 17.5 11.25C17.5 8.9 15.5 7 13.2 7Z"
            fill="white"
          />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#FF4500" />
          <circle cx="9.2" cy="12.5" r="1.3" fill="white" />
          <circle cx="14.8" cy="12.5" r="1.3" fill="white" />
          <path d="M9 15.5C10 16.5 14 16.5 15 15.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
          <path d="M7.5 10V17M7.5 7.2V7.4M11.5 17V10M11.5 12.2C11.5 10.6 13 9.8 14.3 9.8C15.8 9.8 16.5 10.8 16.5 12.5V17" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0000" />
          <path d="M10 9L15.5 12L10 15V9Z" fill="white" />
        </svg>
      );
    case 'google':
      return <Search className={`${className} text-sky-400`} />;
    case 'github':
      return <Code2 className={`${className} text-slate-200`} />;
    case 'discord':
      return <MessageSquare className={`${className} text-indigo-400`} />;
    case 'stripe':
      return <CreditCard className={`${className} text-violet-400`} />;
    case 'analytics':
      return <BarChart3 className={`${className} text-cyan-400`} />;
    case 'hacker-news':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#FF6600" />
          <path d="M8 7L12 13L16 7M12 13V17.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'indie-hackers':
      return <Hash className={`${className} text-sky-400`} />;
    case 'instagram':
      return <Video className={`${className} text-pink-400`} />;
    case 'email':
      return <Mail className={`${className} text-emerald-400`} />;
    case 'community':
      return <Users className={`${className} text-purple-400`} />;
    case 'ads':
      return <Megaphone className={`${className} text-amber-400`} />;
    case 'ai':
      return <Sparkles className={`${className} text-cyan-300`} />;
    case 'growth':
      return <TrendingUp className={`${className} text-emerald-400`} />;
    default:
      return <Globe className={`${className} text-violet-400`} />;
  }
}

export function RocketMark({ className = 'h-5 w-5' }: { className?: string }) {
  return <Rocket className={className} />;
}
