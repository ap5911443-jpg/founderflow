'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';

const NAV_LINKS = [
  { label: 'Product', href: '#product-preview' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'Resources', href: '#channels' },
  { label: 'Pricing', href: '#pricing' },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/60 bg-white/80 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6"
      >
        <Link href="/" aria-label="FounderFlow Home" className="flex items-center">
          <FounderFlowLogo size="sm" tone="light" />
        </Link>

        <div className="hidden md:flex items-center gap-8 text-[14px] text-zinc-500">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-zinc-900"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <Link
            href="/login"
            className="hidden sm:inline text-[14px] text-zinc-500 transition-colors hover:text-zinc-900"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="group hidden sm:inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-[14px] font-medium text-white transition-all hover:bg-zinc-800"
          >
            Get started
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden rounded-full border border-zinc-200 p-2 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-zinc-200/70 bg-white"
          >
            <div className="px-6 py-4 flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-zinc-700 hover:text-zinc-900"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2.5 pt-3 border-t border-zinc-200/70">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-zinc-200 py-2 text-center text-sm font-medium text-zinc-800"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-zinc-900 py-2 text-center text-sm font-medium text-white"
                >
                  Get started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
