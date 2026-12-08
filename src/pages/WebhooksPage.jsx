import { useEffect, useState } from 'react';
import { get } from '../lib/api';
import { PageHeader, Panel, Button, StatusBadge } from '../components/ui/FormControls';

export default function WebhooksPage() {
  const [settings, setSettings] = useState(null);
  const [events, setEvents] = useState([]);

  const load = async () => {
    const [s, w] = await Promise.all([
      get('/settings').catch(() => ({ data: {} })),
      get('/webhooks', { limit: 100 }).catch(() => ({ data: [] })),
    ]);
    setSettings(s.data);
    setEvents(w.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const endpoint =
    settings?.webhookBaseUrl && settings?.defaultWebhookPath
      ? `${settings.webhookBaseUrl.replace(/\/$/, '')}${settings.defaultWebhookPath}`
      : `${window.location.origin}/api/webhooks/bolna`;

  return (
    <div>
      <PageHeader
        title="Webhooks"
        subtitle="Configure Bolna agent webhooks to POST here, then inspect received payloads."
        actions={<Button variant="secondary" onClick={load}>Refresh</Button>}
      />
      <Panel className="mb-6 space-y-2">
        <h3 className="text-sm font-semibold text-white">Your webhook endpoint</h3>
        <code className="block break-all rounded-xl bg-black/30 px-3 py-2 text-sm text-brand-100">{endpoint}</code>
        <p className="text-xs text-[var(--color-muted)]">
          Set this URL on each agent (or use the auto-hint on the agent form). Bolna sends execution lifecycle events after calls.
        </p>
      </Panel>
      <Panel>
        <h3 className="mb-3 text-sm font-semibold text-white">Received events (stored in MySQL)</h3>
        {events.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">No webhook payloads received yet.</p>
        ) : (
          <ul className="space-y-3">
            {events.map((ev) => (
              <li key={ev.id} className="rounded-xl border border-[var(--color-panel-border)] bg-black/20 p-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <StatusBadge status={ev.eventType} />
                  <span className="text-[var(--color-muted)]">{new Date(ev.receivedAt).toLocaleString()}</span>
                  {ev.executionId ? <span className="font-mono text-xs">{ev.executionId}</span> : null}
                </div>
                <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-[#0a0f14] p-2 text-xs text-slate-300">
                  {JSON.stringify(ev.payload, null, 2)}
                </pre>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}