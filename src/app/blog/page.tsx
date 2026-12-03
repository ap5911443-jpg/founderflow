import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/Navbar';

const ARTICLES = [
  {
    tag: 'Launch Strategy',
    title: 'The Exact 14-Stage Sequence After Finishing Your SaaS MVP',
    excerpt:
      'Why jumping straight to Google Ads burns runway — and how chronological execution turns early launches into compounding acquisition.',
    readTime: '6 min read',
  },
  {
    tag: 'Directory Launches',
    title: 'How to Combine Product Hunt, Hacker News & 12 Niche Directories',
    excerpt:
      'A practical guide to staggering directory submissions over 14 days for steady backlinks and qualified signups.',
    readTime: '5 min read',
  },
  {
    tag: 'Customer Acquisition',
    title: 'Getting Your First 10 Paying B2B Customers Without Paid Ads',
    excerpt:
      'Using trigger-based outreach, private beta calls, and community problem-solving to validate willingness to pay fast.',
    readTime: '7 min read',
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <LandingNavbar />
      <main className="mx-auto max-w-[1000px] px-6 py-16 md:py-24">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-900 mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">FounderFlow Growth Journal</h1>
        <p className="mt-3 text-zinc-500 max-w-2xl">
          Practical guides on launching, acquiring first customers, and scaling SaaS businesses sustainably.
        </p>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {ARTICLES.map((post) => (
            <article key={post.title} className="ff-card rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[#ff5a00] font-medium mb-3">
                  <span>{post.tag}</span>
                  <span className="text-zinc-400">{post.readTime}</span>
                </div>
                <h2 className="text-lg font-semibold text-zinc-900">{post.title}</h2>
                <p className="mt-2.5 text-sm text-zinc-500 leading-relaxed">{post.excerpt}</p>
              </div>
              <Link
                href="/signup"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 hover:text-[#ff5a00]"
              >
                <BookOpen className="h-3.5 w-3.5" /> Read full playbooks inside app
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
