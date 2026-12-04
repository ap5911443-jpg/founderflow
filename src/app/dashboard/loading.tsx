import React from 'react';

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-44 rounded-lg bg-zinc-200" />
          <div className="h-3.5 w-64 rounded-md bg-zinc-100" />
        </div>
        <div className="h-9 w-36 rounded-xl bg-zinc-100" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-zinc-200/70 bg-white p-4 space-y-3">
            <div className="h-3 w-20 rounded bg-zinc-100" />
            <div className="h-6 w-16 rounded bg-zinc-200" />
          </div>
        ))}
      </div>

      <div className="h-80 rounded-xl border border-zinc-200/70 bg-white p-5 space-y-3">
        <div className="h-4 w-40 rounded bg-zinc-200" />
        <div className="h-4 w-full rounded bg-zinc-100" />
        <div className="h-4 w-5/6 rounded bg-zinc-100" />
        <div className="h-4 w-4/6 rounded bg-zinc-100" />
      </div>
    </div>
  );
}
