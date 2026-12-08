import {
  TextField,
  TextArea,
  SelectField,
  SliderField,
  ToggleField,
  Panel,
} from './ui/FormControls';

const agentTypes = [
  { value: 'simple_llm_agent', label: 'Simple LLM agent' },
  { value: 'knowledgebase_agent', label: 'Knowledge base agent' },
  { value: 'graph_agent', label: 'Graph agent' },
  { value: 'realtime_agent', label: 'Realtime (speech-to-speech)' },
];

export default function AgentForm({ value, onChange, webhookHint }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel className="space-y-4">
        <h3 className="text-sm font-semibold text-white">Identity & prompts</h3>
        <TextField label="Agent name" value={value.agentName} onChange={(e) => set('agentName')(e.target.value)} />
        <TextArea
          label="Welcome message"
          value={value.welcomeMessage}
          onChange={(e) => set('welcomeMessage')(e.target.value)}
        />
        <TextField
          label="Webhook URL"
          hint={webhookHint}
          value={value.webhookUrl}
          onChange={(e) => set('webhookUrl')(e.target.value)}
          placeholder="https://your-server/api/webhooks/bolna"
        />
        <TextArea
          label="System prompt"
          rows={6}
          value={value.systemPrompt}
          onChange={(e) => set('systemPrompt')(e.target.value)}
        />
        <SelectField
          label="Agent type"
          options={agentTypes}
          value={value.agentType}
          onChange={(e) => set('agentType')(e.target.value)}
        />
        {value.agentType === 'knowledgebase_agent' ? (
          <TextField
            label="Knowledge base IDs (comma-separated)"
            hint="Create KBs first, then paste rag_id values"
            value={value.vectorIds}
            onChange={(e) => set('vectorIds')(e.target.value)}
          />
        ) : null}
      </Panel>

      <Panel className="space-y-4">
        <h3 className="text-sm font-semibold text-white">LLM</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Provider" value={value.llmProvider} onChange={(e) => set('llmProvider')(e.target.value)} />
          <TextField label="Model" value={value.llmModel} onChange={(e) => set('llmModel')(e.target.value)} />
        </div>
        <SliderField
          label="Max tokens"
          min={50}
          max={2000}
          step={10}
          value={value.maxTokens}
          onChange={set('maxTokens')}
        />
        <SliderField
          label="Temperature"
          min={0}
          max={2}
          step={0.1}
          value={value.temperature}
          onChange={set('temperature')}
          format={(v) => v.toFixed(1)}
        />
      </Panel>

      <Panel className="space-y-4">
        <h3 className="text-sm font-semibold text-white">Speech-to-text</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Provider"
            value={value.transcriberProvider}
            onChange={(e) => set('transcriberProvider')(e.target.value)}
          />
          <TextField label="Model" value={value.transcriberModel} onChange={(e) => set('transcriberModel')(e.target.value)} />
          <TextField label="Language" value={value.language} onChange={(e) => set('language')(e.target.value)} />
        </div>
        <SliderField label="Endpointing (ms)" min={100} max={1000} step={10} value={value.endpointing} onChange={set('endpointing')} />
        <SliderField
          label="Sampling rate (Hz)"
          min={8000}
          max={48000}
          step={1000}
          value={value.samplingRate}
          onChange={set('samplingRate')}
        />
        <ToggleField label="Stream transcription" checked={value.streamTranscriber} onChange={set('streamTranscriber')} />
      </Panel>

      <Panel className="space-y-4">
        <h3 className="text-sm font-semibold text-white">Text-to-speech & telephony</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Synthesizer provider"
            value={value.synthesizerProvider}
            onChange={(e) => set('synthesizerProvider')(e.target.value)}
          />
          <TextField label="Voice model" value={value.synthModel} onChange={(e) => set('synthModel')(e.target.value)} />
          <TextField label="Voice name" value={value.voice} onChange={(e) => set('voice')(e.target.value)} />
          <TextField label="Voice ID" value={value.voiceId} onChange={(e) => set('voiceId')(e.target.value)} />
          <TextField label="Input provider" value={value.inputProvider} onChange={(e) => set('inputProvider')(e.target.value)} />
          <TextField label="Output provider" value={value.outputProvider} onChange={(e) => set('outputProvider')(e.target.value)} />
        </div>
        <SliderField label="Synth buffer size" min={50} max={500} step={10} value={value.bufferSize} onChange={set('bufferSize')} />
        <ToggleField label="Stream synthesis" checked={value.streamSynth} onChange={set('streamSynth')} />
      </Panel>

      <Panel className="space-y-4 xl:col-span-2">
        <h3 className="text-sm font-semibold text-white">Call behavior</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <SliderField
            label="Max call length (seconds)"
            min={30}
            max={2400}
            step={30}
            value={value.callTerminate}
            onChange={set('callTerminate')}
          />
          <SliderField
            label="Hangup after silence (seconds)"
            min={3}
            max={60}
            step={1}
            value={value.hangupAfterSilence}
            onChange={set('hangupAfterSilence')}
          />
          <SliderField
            label="Incremental delay (ms)"
            min={0}
            max={500}
            step={10}
            value={value.incrementalDelay}
            onChange={set('incrementalDelay')}
          />
          <SliderField
            label="Words before interruption"
            min={1}
            max={10}
            step={1}
            value={value.numberOfWordsForInterruption}
            onChange={set('numberOfWordsForInterruption')}
          />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <ToggleField label="Interruptible" checked={value.interruptible} onChange={set('interruptible')} hint="Allow caller to cut in" />
          <ToggleField label="Optimize latency" checked={value.optimizeLatency} onChange={set('optimizeLatency')} />
          <ToggleField label="Voicemail detection" checked={value.voicemail} onChange={set('voicemail')} />
          <ToggleField label="Use fillers" checked={value.useFillers} onChange={set('useFillers')} hint="Natural hesitation while thinking" />
        </div>
      </Panel>
    </div>
  );
}