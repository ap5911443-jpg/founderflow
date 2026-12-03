'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Download, Loader2, Save, Trash2 } from 'lucide-react';
import type { UserProfile, UserSubscription } from '@/types/domain';

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [fullName, setFullName] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          setProfile(data.profile);
          setFullName(data.profile.fullName || '');
          setNotificationsEnabled(Boolean(data.profile.notificationsEnabled));
        }
        setSubscription(data.subscription || null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, notificationsEnabled }),
    });
    if (res.ok) setSavedMsg('Account settings saved.');
    setSaving(false);
  }

  async function handleDeleteAccount() {
    const res = await fetch('/api/settings', { method: 'DELETE' });
    if (res.ok) {
      router.push('/');
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#ff5a00]" /> Loading settings...
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Settings</h1>
        <p className="text-xs text-zinc-500">Manage your profile, notifications, data export, and account security.</p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="ff-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900">Profile &amp; Notifications</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
            <input
              disabled
              value={profile?.email || ''}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm text-zinc-500"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={(e) => setNotificationsEnabled(e.target.checked)}
            className="rounded border-zinc-300"
          />
          Receive task reminders and weekly growth notifications
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Profile
          </button>
          <Link href="/forgot-password" className="rounded-full border border-zinc-200 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50">
            Change / Reset Password
          </Link>
        </div>
      </form>

      <div className="ff-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">Startup &amp; Subscription</h2>
          <p className="text-xs text-zinc-500 mt-1">
            Current plan: <strong className="text-[#ff5a00] uppercase">{subscription?.plan || 'free'}</strong> ({subscription?.status || 'inactive'})
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/dashboard/startup" className="rounded-full border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50">
            Edit Startup
          </Link>
          <Link href="/dashboard/billing" className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800">
            Manage Billing
          </Link>
        </div>
      </div>

      <div className="ff-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">Data Export</h2>
          <p className="text-xs text-zinc-500 mt-1">
            Download a JSON archive of your tasks, CRM leads, experiments, content calendar, and analytics snapshots.
          </p>
        </div>
        <a
          href="/api/settings/export"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50"
        >
          <Download className="h-3.5 w-3.5" /> Export Workspace JSON
        </a>
      </div>

      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 space-y-3">
        <h2 className="text-base font-semibold text-rose-700">Danger Zone — Delete Account</h2>
        <p className="text-xs text-zinc-600">
          Permanently delete your account, startup profile, tasks, CRM leads, and all workspace data. This cannot be undone.
        </p>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete My Account
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Confirm Permanent Deletion
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
