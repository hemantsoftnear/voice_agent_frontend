import { useEffect, useState } from 'react';
import { formatISO, subDays } from 'date-fns';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { get } from '../lib/api';
import { PageHeader, Panel, Button, TextField, SelectField } from '../components/ui/FormControls';

export default function UsagePage() {
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState('');
  const [from, setFrom] = useState(formatISO(subDays(new Date(), 6), { representation: 'complete' }));
  const [to, setTo] = useState(formatISO(new Date(), { representation: 'complete' }));
  const [usage, setUsage] = useState(null);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    get('/agents')
      .then((res) => {
        const raw = res.data?.agents || res.data?.data || res.data || [];
        const arr = Array.isArray(raw) ? raw : [];
        setAgents(arr);
        if (arr[0]) setAgentId(arr[0].id || arr[0].agent_id);
      })
      .catch(() => {});
    get('/usage/account')
      .then((r) => setAccount(r.data))
      .catch(() => {});
  }, []);

  const loadUsage = async () => {
    if (!agentId) return;
    setLoading(true);
    try {
      const res = await get(`/usage/agent/${agentId}`, {
        from: new Date(from).toISOString(),
        to: new Date(to).toISOString(),
      });
      setUsage(res.data);
    } finally {
      setLoading(false);
    }
  };

  const chartData = usage
    ? Object.entries(usage.summary.byDay).map(([day, v]) => ({
        day,
        calls: v.calls,
        cost: Number(v.cost.toFixed(4)),
        minutes: Number((v.durationSec / 60).toFixed(2)),
      }))
    : [];

  return (
    <div>
      <PageHeader
        title="Usage"
        subtitle="Aggregate call volume, duration, and cost by date range (Bolna executions API, max 7 days)."
      />
      {account ? (
        <Panel className="mb-6 grid gap-3 sm:grid-cols-3">
          <Metric label="Account" value={account.name || account.email || 'Bolna account'} />
          <Metric label="Wallet" value={account.wallet_balance ?? account.balance ?? '—'} />
          <Metric label="Concurrency" value={account.outbound_concurrency ?? account.concurrency ?? '—'} />
        </Panel>
      ) : null}
      <Panel className="mb-6 space-y-3">
        <div className="grid gap-3 md:grid-cols-4">
          <SelectField
            label="Agent"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            options={agents.map((a) => ({
              value: a.id || a.agent_id,
              label: a.agent_name || a.name || a.id,
            }))}
          />
          <TextField label="From" type="datetime-local" value={from.slice(0, 16)} onChange={(e) => setFrom(e.target.value)} />
          <TextField label="To" type="datetime-local" value={to.slice(0, 16)} onChange={(e) => setTo(e.target.value)} />
          <div className="flex items-end">
            <Button onClick={loadUsage} disabled={loading}>
              {loading ? 'Loading…' : 'Load usage'}
            </Button>
          </div>
        </div>
      </Panel>
      {usage ? (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Panel>
              <Metric label="Total calls" value={usage.summary.totalCalls} />
            </Panel>
            <Panel>
              <Metric label="Total duration (min)" value={(usage.summary.totalDurationSec / 60).toFixed(2)} />
            </Panel>
            <Panel>
              <Metric label="Total cost" value={usage.summary.totalCost.toFixed(4)} />
            </Panel>
          </div>
          <Panel>
            <h3 className="mb-4 text-sm font-semibold text-white">Calls & cost by day</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a3645" />
                  <XAxis dataKey="day" stroke="#8b98a8" fontSize={12} />
                  <YAxis stroke="#8b98a8" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#151b22', border: '1px solid #243041' }} />
                  <Bar dataKey="calls" fill="#0073ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </>
      ) : null}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div>
      <div className="text-xs text-[var(--color-muted)]">{label}</div>
      <div className="mt-1 text-lg font-semibold text-white">{value}</div>
    </div>
  );
}