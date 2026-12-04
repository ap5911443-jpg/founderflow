import crypto from 'node:crypto';
import { isSupabaseConfigured } from '@/lib/config';
import { getLocalDb } from '@/lib/db/local-sqlite';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  IntegrationProvider,
  IntegrationScope,
  ToolIntegration,
  ToolIntegrationPublic,
} from '@/types/domain';

function safeJsonParse(raw: unknown): Record<string, string> {
  if (!raw) return {};
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, string>;
  }
  if (typeof raw !== 'string') return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed && !Array.isArray(parsed)
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function mapRow(row: Record<string, unknown>): ToolIntegration {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    startupId: row.startup_id ? String(row.startup_id) : null,
    provider: row.provider as IntegrationProvider,
    scope: (row.scope as IntegrationScope) || 'both',
    label: String(row.label || ''),
    credentials: safeJsonParse(row.credentials_json),
    status: (row.status as 'connected' | 'error') || 'connected',
    lastSyncedAt: row.last_synced_at ? String(row.last_synced_at) : null,
    lastSyncSummary: String(row.last_sync_summary || ''),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function maskSecretValue(key: string, value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const sensitiveKeys = ['apiKey', 'accessToken', 'secretKey'];
  if (!sensitiveKeys.includes(key)) {
    return trimmed;
  }
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

export function toPublicIntegration(item: ToolIntegration): ToolIntegrationPublic {
  const maskedFields: Record<string, string> = {};
  for (const [k, v] of Object.entries(item.credentials || {})) {
    maskedFields[k] = maskSecretValue(k, v);
  }
  return {
    id: item.id,
    provider: item.provider,
    scope: item.scope,
    label: item.label,
    maskedFields,
    status: item.status,
    lastSyncedAt: item.lastSyncedAt,
    lastSyncSummary: item.lastSyncSummary,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    String(err.message || '').includes('tool_integrations')
  );
}

async function readSupabaseMetadataIntegrations(userId: string): Promise<ToolIntegration[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];
  const { data } = await admin.auth.admin.getUserById(userId);
  const raw = data.user?.user_metadata?.tool_integrations;
  if (!Array.isArray(raw)) return [];
  return raw as ToolIntegration[];
}

async function writeSupabaseMetadataIntegrations(
  userId: string,
  list: ToolIntegration[]
): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  const { data } = await admin.auth.admin.getUserById(userId);
  const currentMeta = (data.user?.user_metadata as Record<string, unknown>) || {};
  await admin.auth.admin.updateUserById(userId, {
    user_metadata: {
      ...currentMeta,
      tool_integrations: list,
    },
  });
}

export async function listToolIntegrations(userId: string): Promise<ToolIntegration[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return readSupabaseMetadataIntegrations(userId);
    const { data, error } = await supabase
      .from('tool_integrations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error && isMissingTableError(error)) {
      return readSupabaseMetadataIntegrations(userId);
    }
    return (data || []).map(mapRow);
  }

  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM tool_integrations WHERE user_id = ? ORDER BY updated_at DESC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapRow);
}

export async function getToolIntegrationById(
  userId: string,
  id: string
): Promise<ToolIntegration | null> {
  const all = await listToolIntegrations(userId);
  return all.find((item) => item.id === id) ?? null;
}

export async function upsertToolIntegration(
  userId: string,
  input: {
    startupId: string | null;
    provider: IntegrationProvider;
    scope: IntegrationScope;
    label: string;
    credentials: Record<string, string>;
    status?: 'connected' | 'error';
    lastSyncedAt?: string | null;
    lastSyncSummary?: string;
  }
): Promise<ToolIntegration> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('tool_integrations')
        .upsert(
          {
            user_id: userId,
            startup_id: input.startupId,
            provider: input.provider,
            scope: input.scope,
            label: input.label,
            credentials_json: input.credentials,
            status: input.status || 'connected',
            last_synced_at: input.lastSyncedAt ?? null,
            last_sync_summary: input.lastSyncSummary || '',
            updated_at: now,
          },
          { onConflict: 'user_id,provider' }
        )
        .select('*')
        .single();

      if (!error && data) {
        return mapRow(data);
      }
      if (error && !isMissingTableError(error)) {
        throw new Error(error.message || 'Failed to save tool integration.');
      }
    }

    const existing = await readSupabaseMetadataIntegrations(userId);
    const match = existing.find((item) => item.provider === input.provider);
    const nextItem: ToolIntegration = {
      id: match?.id || crypto.randomUUID(),
      userId,
      startupId: input.startupId,
      provider: input.provider,
      scope: input.scope,
      label: input.label,
      credentials: input.credentials,
      status: input.status || 'connected',
      lastSyncedAt: input.lastSyncedAt ?? null,
      lastSyncSummary: input.lastSyncSummary || '',
      createdAt: match?.createdAt || now,
      updatedAt: now,
    };
    const updated = [
      nextItem,
      ...existing.filter((item) => item.provider !== input.provider),
    ];
    await writeSupabaseMetadataIntegrations(userId, updated);
    return nextItem;
  }

  const db = getLocalDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO tool_integrations (
      id, user_id, startup_id, provider, scope, label, credentials_json, status, last_synced_at, last_sync_summary, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, provider) DO UPDATE SET
      startup_id = excluded.startup_id,
      scope = excluded.scope,
      label = excluded.label,
      credentials_json = excluded.credentials_json,
      status = excluded.status,
      last_synced_at = excluded.last_synced_at,
      last_sync_summary = excluded.last_sync_summary,
      updated_at = excluded.updated_at
  `).run(
    id,
    userId,
    input.startupId,
    input.provider,
    input.scope,
    input.label,
    JSON.stringify(input.credentials),
    input.status || 'connected',
    input.lastSyncedAt ?? null,
    input.lastSyncSummary || '',
    now,
    now
  );

  const row = db
    .prepare('SELECT * FROM tool_integrations WHERE user_id = ? AND provider = ?')
    .get(userId, input.provider) as Record<string, unknown>;
  return mapRow(row);
}

export async function updateToolIntegrationSync(
  userId: string,
  id: string,
  status: 'connected' | 'error',
  lastSyncSummary: string
): Promise<ToolIntegration | null> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('tool_integrations')
        .update({
          status,
          last_synced_at: now,
          last_sync_summary: lastSyncSummary,
          updated_at: now,
        })
        .eq('user_id', userId)
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (!error) {
        return data ? mapRow(data) : null;
      }
      if (!isMissingTableError(error)) {
        return null;
      }
    }

    const existing = await readSupabaseMetadataIntegrations(userId);
    const found = existing.find((item) => item.id === id);
    if (!found) return null;
    const updatedItem: ToolIntegration = {
      ...found,
      status,
      lastSyncedAt: now,
      lastSyncSummary,
      updatedAt: now,
    };
    await writeSupabaseMetadataIntegrations(
      userId,
      existing.map((item) => (item.id === id ? updatedItem : item))
    );
    return updatedItem;
  }

  const db = getLocalDb();
  const res = db
    .prepare(
      'UPDATE tool_integrations SET status = ?, last_synced_at = ?, last_sync_summary = ?, updated_at = ? WHERE user_id = ? AND id = ?'
    )
    .run(status, now, lastSyncSummary, now, userId, id);
  if (res.changes === 0) return null;
  const row = db
    .prepare('SELECT * FROM tool_integrations WHERE user_id = ? AND id = ?')
    .get(userId, id) as Record<string, unknown>;
  return mapRow(row);
}

export async function deleteToolIntegration(userId: string, id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from('tool_integrations')
        .delete()
        .eq('user_id', userId)
        .eq('id', id);

      if (!error) return true;
      if (!isMissingTableError(error)) return false;
    }

    const existing = await readSupabaseMetadataIntegrations(userId);
    const next = existing.filter((item) => item.id !== id);
    if (next.length === existing.length) return false;
    await writeSupabaseMetadataIntegrations(userId, next);
    return true;
  }

  const db = getLocalDb();
  const res = db
    .prepare('DELETE FROM tool_integrations WHERE user_id = ? AND id = ?')
    .run(userId, id);
  return res.changes > 0;
}
