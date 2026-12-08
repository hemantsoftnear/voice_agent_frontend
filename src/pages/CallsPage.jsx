import { useEffect, useState } from 'react';
import { PhoneCall, PhoneOff } from 'lucide-react';
import { toast } from 'sonner';
import { get, post } from '../lib/api';
import { PageHeader, Panel, Button, TextField, SelectField, StatusBadge } from '../components/ui/FormControls';

export default function CallsPage() {
  const [agents, setAgents] = useState([]);
  const [recent, setRecent] = useState([]);
  const [form, setForm] = useState({
    agentId: '',
    recipientPhoneNumber: '+91',
    fromPhoneNumber: '',
    agentVersionId: '',
  });
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [ag, rc] = await Promise.all([
      get('/agents').catch(() => ({ data: [] })),
      get('/calls/recent', { limit: 20 }).catch(() => ({ data: [] })),
    ]);
    const list = ag.data?.agents || ag.data?.data || ag.data || [];
    const arr = Array.isArray(list) ? list : [];
    setAgents(arr);
    if (!form.agentId && arr[0]) {
      setForm((f) => ({ ...f, agentId: arr[0].id || arr[0].agent_id }));
    }
    setRecent(rc.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const placeCall = async () => {
    if (!form.agentId || !form.recipientPhoneNumber) {
      toast.error('Agent and recipient phone (E.164) are required');
      return;
    }
    setLoading(true);
    try {
      const res = await post('/calls', {
        agentId: form.agentId,
        recipientPhoneNumber: form.recipientPhoneNumber,
        fromPhoneNumber: form.fromPhoneNumber || undefined,
        agentVersionId: form.agentVersionId || undefined,
      });
      toast.success(`Call queued — execution ${res.data?.execution_id || ''}`);
      load();
    } finally {
      setLoading(false);
    }
  };

  const stopCall = async (executionId) => {
    await post(`/calls/${executionId}/stop`);
    toast.success('Stop requested');
    load();
  };

  return (
    <div>
      <PageHeader title="Calls" subtitle="Make outbound Bolna calls and stop queued or scheduled executions." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Place call</h3>
          <SelectField
            label="Agent"
            value={form.agentId}
            onChange={(e) => setForm({ ...form, agentId: e.target.value })}
            options={[
              { value: '', label: 'Select agent…' },
              ...agents.map((a) => ({
                value: a.id || a.agent_id,
                label: a.agent_name || a.name || a.id || a.agent_id,
              })),
            ]}
          />
          <TextField
            label="Recipient (E.164)"
            value={form.recipientPhoneNumber}
            onChange={(e) => setForm({ ...form, recipientPhoneNumber: e.target.value })}
            placeholder="+919876543210"
          />
          <TextField
            label="From number (optional)"
            hint="Leave empty to use Bolna default"
            value={form.fromPhoneNumber}
            onChange={(e) => setForm({ ...form, fromPhoneNumber: e.target.value })}
          />
          <TextField
            label="Agent version ID (optional)"
            value={form.agentVersionId}
            onChange={(e) => setForm({ ...form, agentVersionId: e.target.value })}
          />
          <Button onClick={placeCall} disabled={loading}>
            <PhoneCall size={16} /> {loading ? 'Dialing…' : 'Make call'}
          </Button>
        </Panel>
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Recent calls (local log)</h3>
          {recent.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]">No calls placed from this app yet.</p>
          ) : (
            <ul className="space-y-2">
              {recent.map((c) => (
                <li key={c.id} className="rounded-xl border border-[var(--color-panel-border)] bg-black/20 p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-white">{c.recipient || '—'}</div>
                      <div className="mt-1 font-mono text-xs text-slate-400">{c.executionId}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                  {['queued', 'scheduled', 'rescheduled'].includes(String(c.status)) ? (
                    <Button variant="danger" className="mt-2 !py-1.5 text-xs" onClick={() => stopCall(c.executionId)}>
                      <PhoneOff size={14} /> Stop call
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}