import { useEffect, useState } from 'react';
import { formatISO, subDays } from 'date-fns';
import { get } from '../lib/api';
import { PageHeader, Panel, Button, TextField, SelectField, StatusBadge } from '../components/ui/FormControls';

export default function ExecutionsPage() {
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState('');
  const [executionId, setExecutionId] = useState('');
  const [from, setFrom] = useState(formatISO(subDays(new Date(), 3), { representation: 'complete' }));
  const [to, setTo] = useState(formatISO(new Date(), { representation: 'complete' }));
  const [list, setList] = useState([]);
  const [detail, setDetail] = useState(null);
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
  }, []);

  const loadList = async () => {
    if (!agentId) return;
    setLoading(true);
    try {
      const res = await get(`/executions/agent/${agentId}`, {
        page_number: 1,
        page_size: 50,
        from: new Date(from).toISOString(),
        to: new Date(to).toISOString(),
      });
      const rows = res.data?.executions || res.data?.data || res.data?.items || [];
      setList(Array.isArray(rows) ? rows : []);
    } finally {
      setLoading(false);
    }
  };

  const loadOne = async () => {
    if (!executionId) return;
    const res = await get(`/executions/${executionId}`);
    setDetail(res.data);
  };

  return (
    <div>
      <PageHeader title="Executions" subtitle="List agent executions with date filters and fetch a single execution by ID." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="space-y-3">
          <h3 className="text-sm font-semibold text-white">List by agent & date</h3>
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
          <Button onClick={loadList} disabled={loading}>
            {loading ? 'Loading…' : 'Load executions'}
          </Button>
          <p className="text-xs text-[var(--color-muted)]">Bolna requires UTC ISO dates and a max 7-day window.</p>
          <div className="max-h-[420px] space-y-2 overflow-auto">
            {list.map((row) => {
              const id = row.id || row.execution_id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setExecutionId(id)}
                  className="block w-full rounded-lg border border-[var(--color-panel-border)] bg-black/20 px-3 py-2 text-left text-sm hover:bg-white/5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs">{id}</span>
                    <StatusBadge status={row.status} />
                  </div>
                  <div className="mt-1 text-xs text-[var(--color-muted)]">{row.created_at || row.createdAt}</div>
                </button>
              );
            })}
          </div>
        </Panel>
        <Panel className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Get execution</h3>
          <TextField label="Execution ID" value={executionId} onChange={(e) => setExecutionId(e.target.value)} />
          <Button onClick={loadOne}>Fetch execution</Button>
          {detail ? (
            <pre className="max-h-[520px] overflow-auto rounded-xl bg-[#0a0f14] p-3 text-xs text-slate-200">
              {JSON.stringify(detail, null, 2)}
            </pre>
          ) : (
            <p className="text-sm text-[var(--color-muted)]">Select a row or paste an execution ID.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}