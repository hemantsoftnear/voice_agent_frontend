import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import AgentForm from '../components/AgentForm';
import { defaultAgentForm, toAgentPayload } from '../lib/agentDefaults';
import { get, post, put } from '../lib/api';
import { Button, PageHeader } from '../components/ui/FormControls';

export default function AgentEditorPage() {
  const { agentId } = useParams();
  const isEdit = Boolean(agentId);
  const navigate = useNavigate();
  const [form, setForm] = useState(defaultAgentForm);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    get('/settings')
      .then((r) => {
        setSettings(r.data);
        if (!isEdit && r.data?.webhookBaseUrl && r.data?.defaultWebhookPath) {
          const url = `${String(r.data.webhookBaseUrl).replace(/\/$/, '')}${r.data.defaultWebhookPath}`;
          setForm((f) => (f.webhookUrl ? f : { ...f, webhookUrl: url }));
        }
      })
      .catch(() => {});
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const res = await get(`/agents/${agentId}`);
        const a = res.data;
        const cfg = a.agent_config || a;
        const task = cfg.tasks?.[0];
        const llm = task?.tools_config?.llm_agent;
        const llmCfg = llm?.llm_config || {};
        const synth = task?.tools_config?.synthesizer || {};
        const trans = task?.tools_config?.transcriber || {};
        const tcfg = task?.task_config || {};
        const vectorIds =
          llmCfg.vector_store?.provider_config?.vector_ids ||
          llmCfg.vector_store?.vector_ids ||
          [];
        setForm({
          ...defaultAgentForm,
          agentName: cfg.agent_name || defaultAgentForm.agentName,
          welcomeMessage: cfg.agent_welcome_message || defaultAgentForm.welcomeMessage,
          webhookUrl: cfg.webhook_url || defaultAgentForm.webhookUrl,
          systemPrompt: a.agent_prompts?.task_1?.system_prompt || defaultAgentForm.systemPrompt,
          agentType: llm?.agent_type || cfg.agent_type || defaultAgentForm.agentType,
          vectorIds: Array.isArray(vectorIds) ? vectorIds.join(', ') : '',
          llmProvider: llmCfg.provider || defaultAgentForm.llmProvider,
          llmModel: llmCfg.model || defaultAgentForm.llmModel,
          maxTokens: llmCfg.max_tokens ?? defaultAgentForm.maxTokens,
          temperature: llmCfg.temperature ?? defaultAgentForm.temperature,
          transcriberProvider: trans.provider || defaultAgentForm.transcriberProvider,
          transcriberModel: trans.model || defaultAgentForm.transcriberModel,
          language: trans.language || defaultAgentForm.language,
          endpointing: trans.endpointing ?? defaultAgentForm.endpointing,
          samplingRate: trans.sampling_rate ?? defaultAgentForm.samplingRate,
          synthesizerProvider: synth.provider || defaultAgentForm.synthesizerProvider,
          voice: synth.provider_config?.voice || defaultAgentForm.voice,
          voiceId: synth.provider_config?.voice_id || defaultAgentForm.voiceId,
          synthModel: synth.provider_config?.model || defaultAgentForm.synthModel,
          bufferSize: synth.buffer_size ?? defaultAgentForm.bufferSize,
          streamSynth: synth.stream ?? defaultAgentForm.streamSynth,
          streamTranscriber: trans.stream ?? defaultAgentForm.streamTranscriber,
          inputProvider: task?.tools_config?.input?.provider || defaultAgentForm.inputProvider,
          outputProvider: task?.tools_config?.output?.provider || defaultAgentForm.outputProvider,
          callTerminate: tcfg.call_terminate ?? defaultAgentForm.callTerminate,
          hangupAfterSilence: tcfg.hangup_after_silence ?? defaultAgentForm.hangupAfterSilence,
          interruptible: tcfg.interruptible ?? defaultAgentForm.interruptible,
          incrementalDelay: tcfg.incremental_delay ?? defaultAgentForm.incrementalDelay,
          numberOfWordsForInterruption:
            tcfg.number_of_words_for_interruption ?? defaultAgentForm.numberOfWordsForInterruption,
          optimizeLatency: tcfg.optimize_latency ?? defaultAgentForm.optimizeLatency,
          voicemail: tcfg.voicemail ?? defaultAgentForm.voicemail,
          useFillers: tcfg.use_fillers ?? defaultAgentForm.useFillers,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [agentId, isEdit]);

  const webhookHint =
    settings?.webhookBaseUrl && settings?.defaultWebhookPath
      ? `Bolna will POST call events to your server, e.g. ${settings.webhookBaseUrl.replace(/\/$/, '')}${settings.defaultWebhookPath}`
      : 'Point this to your public URL + /api/webhooks/bolna';

  const onSave = async () => {
    setSaving(true);
    try {
      const payload = toAgentPayload(form);
      if (!payload.webhookUrl) {
        toast.error('Webhook URL is required by Bolna when creating agents.');
        return;
      }
      if (isEdit) {
        await put(`/agents/${agentId}`, payload);
        toast.success('Agent updated');
      } else {
        const res = await post('/agents', payload);
        toast.success('Agent created');
        const id = res.data?.agent_id || res.data?.id;
        if (id) navigate(`/agents/${id}/edit`);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-[var(--color-muted)]">Loading agent…</p>;

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit agent' : 'Create agent'}
        subtitle="Full Bolna v2 configuration with sliders and toggles for a faster setup."
        actions={
          <>
            <Link to="/agents">
              <Button variant="secondary">Back</Button>
            </Link>
            <Button onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update agent' : 'Create agent'}
            </Button>
          </>
        }
      />
      <AgentForm value={form} onChange={setForm} webhookHint={webhookHint} />
    </div>
  );
}