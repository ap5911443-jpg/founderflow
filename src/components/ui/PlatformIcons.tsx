import React, { useId } from 'react';
import {
  Rocket,
  Globe,
  BarChart3,
  Sparkles,
  Mail,
  Users,
  Megaphone,
  TrendingUp,
} from 'lucide-react';

export function PlatformBadgeIcon({
  logoKey,
  className = 'h-6 w-6',
}: {
  logoKey: string;
  className?: string;
}) {
  const igGradId = useId();
  switch (logoKey) {
    case 'product-hunt':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#DA552F" />
          <path
            d="M13.3 13.4H10.2V8.8H13.3C14.57 8.8 15.6 9.83 15.6 11.1C15.6 12.37 14.57 13.4 13.3 13.4ZM13.3 6.8H8.2V17.2H10.2V15.4H13.3C15.67 15.4 17.6 13.47 17.6 11.1C17.6 8.73 15.67 6.8 13.3 6.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="#09090B" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#FF4500" />
          <path
            d="M18.67 12.04a1.46 1.46 0 0 0-2.48-1.05 7.12 7.12 0 0 0-3.88-1.22l.66-3.1 2.15.46a1.04 1.04 0 1 0 1.01-.79 1.03 1.03 0 0 0-.96.65l-2.41-.51a.26.26 0 0 0-.31.2l-.74 3.47a7.14 7.14 0 0 0-3.92 1.22 1.46 1.46 0 1 0-1.61 2.4 2.86 2.86 0 0 0-.04.44c0 2.24 2.61 4.06 5.83 4.06s5.83-1.82 5.83-4.06c0-.15-.01-.3-.04-.44a1.46 1.46 0 0 0 .89-1.73ZM9.65 13.08a1.04 1.04 0 1 1 2.08 0 1.04 1.04 0 0 1-2.08 0Zm5.82 2.75c-.71.71-2.07.77-3.47.77s-2.76-.06-3.47-.77a.26.26 0 0 1 .37-.37c.45.45 1.41.61 3.1.61s2.65-.16 3.1-.61a.26.26 0 0 1 .37.37Zm-.19-1.71a1.04 1.04 0 1 1 0-2.08 1.04 1.04 0 0 1 0 2.08Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
          <path
            d="M8.2 10.1V17.5H5.7V10.1H8.2ZM6.95 6.4C7.79 6.4 8.35 6.96 8.35 7.7C8.35 8.43 7.79 9 6.93 9H6.91C6.09 9 5.55 8.43 5.55 7.7C5.55 6.96 6.11 6.4 6.95 6.4ZM18.45 13.15V17.5H15.95V13.45C15.95 12.43 15.58 11.74 14.66 11.74C13.96 11.74 13.55 12.21 13.37 12.66C13.3 12.83 13.28 13.06 13.28 13.29V17.5H10.78C10.78 17.5 10.81 10.67 10.78 10.1H13.28V11.15C13.61 10.64 14.2 9.91 15.52 9.91C17.16 9.91 18.45 10.98 18.45 13.15Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'google':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M21.8 12.23c0-.72-.06-1.41-.19-2.08H12v3.94h5.49a4.69 4.69 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.5Z"
            fill="#4285F4"
          />
          <path
            d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
            fill="#34A853"
          />
          <path
            d="M6.3 13.75A5.99 5.99 0 0 1 5.98 12c0-.61.11-1.2.32-1.75V7.61H2.89A10 10 0 0 0 2 12c0 1.61.39 3.14.89 4.39l3.41-2.64Z"
            fill="#FBBC05"
          />
          <path
            d="M12 6.05c1.5 0 2.84.51 3.9 1.52l2.92-2.92C17.05 3.01 14.74 2 12 2A10 10 0 0 0 2.89 7.61l3.41 2.64C7.1 7.84 9.35 6.05 12 6.05Z"
            fill="#EA4335"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M22.54 7.42a2.78 2.78 0 0 0-1.95-1.96C18.88 5 12 5 12 5s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 7.42 29.9 29.9 0 0 0 1 12a29.9 29.9 0 0 0 .46 4.58 2.78 2.78 0 0 0 1.95 1.96C5.12 19 12 19 12 19s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29.9 29.9 0 0 0 23 12a29.9 29.9 0 0 0-.46-4.58Z"
            fill="#FF0000"
          />
          <path d="M9.75 15.02V8.98L15.45 12l-5.7 3.02Z" fill="#FFFFFF" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="#181717" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
          />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="#5865F2" aria-hidden="true">
          <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
        </svg>
      );
    case 'stripe':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF" />
          <path
            d="M11.67 9.64c0-.66.54-.92 1.44-.92 1.29 0 2.91.39 4.2 1.09V6.05A11.15 11.15 0 0 0 13.11 5.3c-3.44 0-5.73 1.79-5.73 4.79 0 4.67 6.43 3.92 6.43 5.93 0 .78-.68 1.03-1.63 1.03-1.41 0-3.22-.58-4.65-1.36v3.81c1.58.68 3.18.97 4.65.97 3.53 0 5.95-1.74 5.95-4.78-.02-5.04-6.46-4.14-6.46-6.05Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'polar':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" fill="#0062FF" />
          <circle cx="12" cy="12" r="7" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.9" />
          <circle cx="12" cy="12" r="3.2" fill="#FFFFFF" />
        </svg>
      );
    case 'analytics':
      return <BarChart3 className={`${className} text-cyan-600`} />;
    case 'hacker-news':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#FF6600" />
          <path
            d="M7.6 6.8L12 13.3L16.4 6.8M12 13.3V17.7"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'indie-hackers':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#0E2439" />
          <path
            d="M7.2 7.5V16.5M11.6 7.5V16.5M16.8 7.5V16.5M11.6 12H16.8"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <radialGradient id={igGradId} cx="30%" cy="107%" r="150%">
              <stop offset="0%" stopColor="#FDF497" />
              <stop offset="5%" stopColor="#FDF497" />
              <stop offset="45%" stopColor="#FD5949" />
              <stop offset="60%" stopColor="#D6249F" />
              <stop offset="90%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <rect x="1.5" y="1.5" width="21" height="21" rx="5.8" fill={`url(#${igGradId})`} />
          <rect
            x="5.3"
            y="5.3"
            width="13.4"
            height="13.4"
            rx="3.9"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.65"
          />
          <circle cx="12" cy="12" r="3.25" fill="none" stroke="#FFFFFF" strokeWidth="1.65" />
          <circle cx="15.8" cy="8.2" r="0.95" fill="#FFFFFF" />
        </svg>
      );
    case 'email':
      return <Mail className={`${className} text-emerald-600`} />;
    case 'community':
      return <Users className={`${className} text-purple-600`} />;
    case 'ads':
      return <Megaphone className={`${className} text-amber-600`} />;
    case 'ai':
      return <Sparkles className={`${className} text-cyan-600`} />;
    case 'growth':
      return <TrendingUp className={`${className} text-emerald-600`} />;
    default:
      return <Globe className={`${className} text-violet-600`} />;
  }
}

export function RocketMark({ className = 'h-5 w-5' }: { className?: string }) {
  return <Rocket className={className} />;
}
