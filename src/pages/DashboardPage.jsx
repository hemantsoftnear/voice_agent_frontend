import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Phone, Database, Wallet } from 'lucide-react';
import { get } from '../lib/api';
import { PageHeader, Panel, Button, StatusBadge } from '../components/ui/FormControls';

export default function DashboardPage() {
  const [settings, setSettings] = useState(null);
  const [account, setAccount] = useState(null);
  const [agents, setAgents] = useState([]);
  const [recentCalls, setRecentCalls] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const s = await get('/settings');
        setSettings(s.data);
      } catch {
        /* ignore */
      }
      try {
        const a = await get('/usage/account');
        setAccount(a.data);
      } catch {
        /* requires API key */
      }
      try {
        const ag = await get('/agents');
        const list = ag.data?.agents || ag.data?.data || ag.data || [];
        setAgents(Array.isArray(list) ? list.slice(0, 5) : []);
      } catch {
        /* ignore */
      }
      try {
        const c = await get('/calls/recent', { limit: 5 });
        setRecentCalls(c.data || []);
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const quickLinks = [
    { to: '/agents', label: 'Manage agents' },
    { to: '/calls', label: 'Place outbound call' },
    { to: '/knowledge-bases', label: 'Upload knowledge' },
    { to: '/usage', label: 'Usage by date' },
    { to: '/webhooks', label: 'Webhook inbox' },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Manage Bolna voice agents, calls, knowledge bases, and webhooks from one console."
        actions={
          <>
            <Link to="/agents/new">
              <Button>Create agent</Button>
            </Link>
            <Link to="/settings">
              <Button variant="secondary">Settings</Button>
            </Link>
          </>
        }
      />

      {!settings?.bolnaApiKeyConfigured ? (
        <Panel className="mb-6 border-amber-500/30 bg-amber-500/10">
          <p className="text-sm text-amber-100">
            Add your Bolna API key in <Link className="underline" to="/settings">Settings</Link> to connect to{' '}
            <code className="rounded bg-black/30 px-1">api.bolna.ai</code>.
          </p>
        </Panel>
      ) : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Wallet balance" value={account?.wallet_balance ?? account?.balance ?? '—'} />
        <StatCard icon={Bot} label="Agents (sample)" value={agents.length} />
        <StatCard icon={Phone} label="Recent calls logged" value={recentCalls.length} />
        <StatCard icon={Database} label="API status" value={settings?.bolnaApiKeyConfigured ? 'Connected' : 'Setup'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Quick links</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link className="block rounded-xl border border-[var(--color-panel-border)] px-3 py-2 text-sm hover:bg-white/5" to={l.to}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Recent local call logs</h3>
          {recentCalls.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]">Place a call from the Calls page to see activity here.</p>
          ) : (
            <ul className="space-y-2">
              {recentCalls.map((c) => (
                <li key={c.id} className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2 text-sm">
                  <span className="truncate">{c.recipient || c.executionId}</span>
                  <StatusBadge status={c.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <Panel className="flex items-center gap-3 p-4">
      <div className="rounded-xl bg-brand-500/15 p-2 text-brand-100">
        <Icon size={20} />
      </div>
      <div>
        <div className="text-xs text-[var(--color-muted)]">{label}</div>
        <div className="text-xl font-semibold text-white">{value}</div>
      </div>
    </Panel>
  );
}