import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { get, put } from '../lib/api';
import { PageHeader, Panel, Button, TextField } from '../components/ui/FormControls';

export default function SettingsPage() {
  const [bolnaApiKey, setBolnaApiKey] = useState('');
  const [webhookBaseUrl, setWebhookBaseUrl] = useState('');
  const [configured, setConfigured] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    get('/settings').then((res) => {
      setConfigured(Boolean(res.data?.bolnaApiKeyConfigured));
      setWebhookBaseUrl(res.data?.webhookBaseUrl || `${window.location.origin}`);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await put('/settings', {
        bolnaApiKey: bolnaApiKey || undefined,
        webhookBaseUrl,
      });
      toast.success('Settings saved');
      setConfigured(true);
      setBolnaApiKey('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Store your Bolna API key and public webhook base URL for agent creation." />
      <Panel className="max-w-xl space-y-4">
        <div className="rounded-xl border border-[var(--color-panel-border)] bg-black/20 px-3 py-2 text-sm">
          API key status:{' '}
          <span className={configured ? 'text-emerald-300' : 'text-amber-200'}>
            {configured ? 'Configured' : 'Not set'}
          </span>
        </div>
        <TextField
          label="Bolna API key"
          type="password"
          value={bolnaApiKey}
          onChange={(e) => setBolnaApiKey(e.target.value)}
          placeholder={configured ? '••••••••••••••••' : 'Bearer token from Bolna dashboard'}
          hint="Saved in MySQL (AppSetting). Leave blank to keep existing key."
        />
        <TextField
          label="Public app base URL (for webhook hints)"
          value={webhookBaseUrl}
          onChange={(e) => setWebhookBaseUrl(e.target.value)}
          placeholder="https://your-domain.com"
        />
        <Button onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </Button>
      </Panel>
    </div>
  );
}