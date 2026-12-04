'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Plug, RefreshCw, Trash2, X } from 'lucide-react';
import { captureEvent } from '@/lib/analytics/posthog-client';
import { INTEGRATION_PROVIDERS, type ProviderDefinition } from '@/lib/integrations/providers';
import type {
  AnalyticsSnapshot,
  IntegrationProvider,
  RetentionAction,
  ToolIntegrationPublic,
} from '@/types/domain';

export function ToolIntegrationsPanel({
  scope,
  onDataSynced,
}: {
  scope: 'analytics' | 'retention';
  onDataSynced?: (result: {
    snapshot?: AnalyticsSnapshot;
    retentionAction?: RetentionAction;
  }) => void;
}) {
  const [integrations, setIntegrations] = useState<ToolIntegrationPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const availableProviders = INTEGRATION_PROVIDERS.filter(
    (p) => p.scope === scope || p.scope === 'both'
  );

  const [selectedProvider, setSelectedProvider] = useState<IntegrationProvider>(
    availableProviders[0]?.id || 'stripe'
  );
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});

  const loadIntegrations = useCallback(async () => {
    try {
      const res = await fetch(`/api/integrations?scope=${scope}`);
      const json = await res.json();
      if (res.ok) {
        setIntegrations(json.integrations || []);
      }
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    loadIntegrations();
  }, [loadIntegrations]);

  const activeProviderDef: ProviderDefinition =
    availableProviders.find((p) => p.id === selectedProvider) || availableProviders[0];

  function openConnectModal(providerId?: IntegrationProvider) {
    const chosen = providerId || availableProviders[0]?.id || 'stripe';
    setSelectedProvider(chosen);
    setFieldValues({});
    setFeedback(null);
    setShowModal(true);
  }

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: activeProviderDef.id,
          label: activeProviderDef.name,
          credentials: fieldValues,
          syncNow: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not connect tool.' });
        await loadIntegrations();
        return;
      }

      captureEvent('integration_connected', {
        provider: activeProviderDef.id,
        scope,
        sync_ok: Boolean(json.syncResult?.ok),
      });
      await loadIntegrations();
      if (json.syncResult) {
        onDataSynced?.({
          snapshot: json.syncResult.snapshot,
          retentionAction: json.syncResult.retentionAction,
        });
      }
      setFeedback({
        type: 'ok',
        text: json.syncResult?.summary || `${activeProviderDef.name} connected.`,
      });
      setShowModal(false);
    } catch {
      setFeedback({ type: 'err', text: 'Network error connecting tool.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSync(id: string) {
    setSyncingId(id);
    setFeedback(null);
    try {
      const res = await fetch('/api/integrations/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Sync failed.' });
        await loadIntegrations();
        return;
      }
      captureEvent('integration_synced', {
        scope,
        sync_ok: Boolean(json.syncResult?.ok),
      });
      await loadIntegrations();
      if (json.syncResult) {
        onDataSynced?.({
          snapshot: json.syncResult.snapshot,
          retentionAction: json.syncResult.retentionAction,
        });
      }
      setFeedback({ type: 'ok', text: json.syncResult?.summary || 'Synced successfully.' });
    } finally {
      setSyncingId(null);
    }
  }

  async function handleDisconnect(id: string) {
    const res = await fetch(`/api/integrations?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setIntegrations((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-900">
            <Plug className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-zinc-950">Connected Tools</h2>
            <p className="text-[11px] text-zinc-500">
              {scope === 'analytics'
                ? 'Connect Stripe, Polar, PostHog, or GA4 to pull live metrics.'
                : 'Connect Stripe, Polar, Resend, or Intercom to sync dunning and churn signals.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openConnectModal()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer"
        >
          <Plug className="h-3.5 w-3.5" /> Connect Tool
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!loading && integrations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {integrations.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-950">{item.label}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      item.status === 'connected'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {item.status === 'connected' ? 'Connected' : 'Error'}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 truncate mt-0.5">
                  {item.lastSyncSummary || Object.values(item.maskedFields).filter(Boolean).join(' · ')}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSync(item.id)}
                  disabled={syncingId === item.id}
                  title="Sync now"
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${syncingId === item.id ? 'animate-spin' : ''}`} />
                  Sync
                </button>
                <button
                  type="button"
                  onClick={() => handleDisconnect(item.id)}
                  title="Disconnect"
                  className="rounded-md p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleConnect}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-zinc-200 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-950">Connect Existing Tool</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {availableProviders.map((prov) => (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => {
                    setSelectedProvider(prov.id);
                    setFieldValues({});
                    setFeedback(null);
                  }}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                    activeProviderDef.id === prov.id
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  {prov.name}
                </button>
              ))}
            </div>

            <p className="text-xs text-zinc-500">{activeProviderDef.summary}</p>

            {feedback?.type === 'err' && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {feedback.text}
              </div>
            )}

            <div className="space-y-3">
              {activeProviderDef.fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                    {f.label}
                  </label>
                  {f.type === 'select' && f.options ? (
                    <select
                      value={fieldValues[f.key] || f.options[0].value}
                      onChange={(e) =>
                        setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                    >
                      {f.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={f.type}
                      required={f.required}
                      placeholder={f.placeholder}
                      value={fieldValues[f.key] || ''}
                      onChange={(e) =>
                        setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-zinc-200 px-3.5 py-2 text-xs text-zinc-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Connect &amp; Sync
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
