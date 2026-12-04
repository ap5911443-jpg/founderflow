import React from 'react';

export default function AppLoading() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-md space-y-4 animate-pulse">
        <div className="h-6 w-32 rounded-lg bg-zinc-200 mx-auto" />
        <div className="h-24 w-full rounded-2xl bg-zinc-100" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-12 rounded-xl bg-zinc-100" />
          <div className="h-12 rounded-xl bg-zinc-100" />
          <div className="h-12 rounded-xl bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}
