import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, OctagonPause } from 'lucide-react';
import { toast } from 'sonner';
import { del, get, post } from '../lib/api';
import { PageHeader, Panel, Button, StatusBadge } from '../components/ui/FormControls';

function normalizeAgents(data) {
  const raw = data?.agents || data?.data || data;
  return Array.isArray(raw) ? raw : [];
}

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await get('/agents');
      setAgents(normalizeAgents(res.data));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (agent) => {
    const id = agent.id || agent.agent_id;
    const name = agent.agent_name || agent.name || id;
    if (!window.confirm(`Delete agent "${name}"?`)) return;
    await del(`/agents/${id}`);
    toast.success('Agent deleted');
    load();
  };

  const onStopQueued = async (agent) => {
    const id = agent.id || agent.agent_id;
    await post(`/agents/${id}/stop`);
    toast.success('Queued calls stopped for agent');
  };

  return (
    <div>
      <PageHeader
        title="Agents"
        subtitle="Create, update, list, delete, and stop queued calls for Bolna voice agents."
        actions={
          <Link to="/agents/new">
            <Button>Create agent</Button>
          </Link>
        }
      />
      <Panel className="overflow-x-auto">
        {loading ? (
          <p className="text-sm text-[var(--color-muted)]">Loading agents…</p>
        ) : agents.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">No agents yet. Create your first agent.</p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="text-[var(--color-muted)]">
              <tr className="border-b border-[var(--color-panel-border)]">
                <th className="px-2 py-2 font-medium">Name</th>
                <th className="px-2 py-2 font-medium">Agent ID</th>
                <th className="px-2 py-2 font-medium">Status</th>
                <th className="px-2 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => {
                const id = agent.id || agent.agent_id;
                return (
                  <tr key={id} className="border-b border-[var(--color-panel-border)]/60">
                    <td className="px-2 py-3 font-medium text-white">{agent.agent_name || agent.name || '—'}</td>
                    <td className="px-2 py-3 font-mono text-xs text-slate-300">{id}</td>
                    <td className="px-2 py-3">
                      <StatusBadge status={agent.status || agent.state || 'active'} />
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link to={`/agents/${id}/edit`}>
                          <Button variant="secondary" className="!px-2.5 !py-2">
                            <Pencil size={16} />
                          </Button>
                        </Link>
                        <Button variant="secondary" className="!px-2.5 !py-2" onClick={() => onStopQueued(agent)} title="Stop queued calls">
                          <OctagonPause size={16} />
                        </Button>
                        <Button variant="danger" className="!px-2.5 !py-2" onClick={() => onDelete(agent)} title="Delete agent">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}