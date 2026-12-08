export const defaultAgentForm = {
  agentName: 'Support Assistant',
  welcomeMessage: 'Hi! How can I help you today?',
  webhookUrl: '',
  systemPrompt: 'You are a helpful voice assistant. Keep replies concise and friendly.',
  agentType: 'simple_llm_agent',
  vectorIds: '',
  llmProvider: 'openai',
  llmModel: 'gpt-5.4-mini',
  maxTokens: 150,
  temperature: 1,
  transcriberProvider: 'deepgram',
  transcriberModel: 'nova-3',
  language: 'en',
  endpointing: 250,
  samplingRate: 16000,
  synthesizerProvider: 'elevenlabs',
  voice: 'Angelica',
  voiceId: 'IkSv4tkouLJ6kYsQA7XD',
  synthModel: 'eleven_turbo_v2_5',
  bufferSize: 250,
  streamSynth: true,
  streamTranscriber: true,
  inputProvider: 'plivo',
  outputProvider: 'plivo',
  callTerminate: 90,
  hangupAfterSilence: 10,
  interruptible: true,
  incrementalDelay: 100,
  numberOfWordsForInterruption: 2,
  optimizeLatency: true,
  voicemail: false,
  useFillers: false,
};

export function toAgentPayload(form) {
  return {
    ...form,
    vectorIds: String(form.vectorIds || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
}