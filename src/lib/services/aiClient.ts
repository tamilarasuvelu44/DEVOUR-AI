import { auth } from '../firebase';
import type { CitationSource, LocalAttachment, ModelId, ModelSpec, ProviderStatus, VoiceId } from '../../types/devour';

async function getBearerHeader(): Promise<HeadersInit> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to use DEVOUR AI.');
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchModelRegistry(): Promise<{
  models: ModelSpec[];
  providers: ProviderStatus[];
}> {
  const res = await fetch('/api/models');
  if (!res.ok) throw new Error('Failed to load model registry.');
  const json = (await res.json()) as { models: ModelSpec[]; providers?: ProviderStatus[] };
  return {
    models: json.models,
    providers: json.providers ?? [],
  };
}

export interface StreamChatParams {
  model: ModelId;
  prompt: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  systemInstruction?: string;
  memories: Array<{ title: string; content: string }>;
  webSearch: boolean;
  urlContext?: boolean;
  speedMode?: 'instant' | 'balanced' | 'deep';
  attachments: LocalAttachment[];
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
}

export interface StreamChatResult {
  text: string;
  model: string;
  sources: CitationSource[];
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

export async function streamChatCompletion(params: StreamChatParams): Promise<StreamChatResult> {
  const headers = await getBearerHeader();
  const payload = {
    model: params.model,
    prompt: params.prompt,
    history: params.history,
    systemInstruction: params.systemInstruction,
    memories: params.memories,
    webSearch: params.webSearch,
    urlContext: params.urlContext ?? true,
    speedMode: params.speedMode ?? 'instant',
    attachments: params.attachments.map((a) => ({
      name: a.name,
      mimeType: a.mimeType,
      data: a.data,
      textContent: a.textContent,
    })),
  };

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: params.signal,
  });

  if (!res.ok) {
    const errJson = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errJson.error || `Request failed (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('Streaming is not supported in this browser.');

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let result: StreamChatResult = {
    text: '',
    model: params.model,
    sources: [],
    inputTokens: 0,
    outputTokens: 0,
    latencyMs: 0,
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() ?? '';

    for (const block of lines) {
      const trimmed = block.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr) continue;
      const event = JSON.parse(jsonStr) as {
        type: 'delta' | 'done' | 'error';
        text?: string;
        model?: string;
        sources?: CitationSource[];
        inputTokens?: number;
        outputTokens?: number;
        latencyMs?: number;
        error?: string;
      };

      if (event.type === 'delta' && event.text) {
        fullText += event.text;
        params.onDelta(event.text);
      } else if (event.type === 'error') {
        throw new Error(event.error || 'AI generation failed.');
      } else if (event.type === 'done') {
        result = {
          text: fullText,
          model: event.model || params.model,
          sources: event.sources || [],
          inputTokens: event.inputTokens || 0,
          outputTokens: event.outputTokens || 0,
          latencyMs: event.latencyMs || 0,
        };
      }
    }
  }

  return result;
}

export async function rankRelevantMemories(
  query: string,
  memories: Array<{ id: string; title: string; content: string }>
): Promise<string[]> {
  if (memories.length === 0) return [];
  const headers = await getBearerHeader();
  const res = await fetch('/api/memory/rank', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, memories }),
  });
  if (!res.ok) return memories.slice(0, 6).map((m) => m.id);
  const data = (await res.json()) as { rankedIds: string[] };
  return data.rankedIds;
}

export async function transcribeAudioBlob(blob: Blob): Promise<{ text: string; latencyMs: number }> {
  const headers = await getBearerHeader();
  const arrayBuffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const audioBase64 = btoa(binary);

  const res = await fetch('/api/voice/transcribe', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      audioBase64,
      mimeType: blob.type || 'audio/webm',
    }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Audio transcription failed.');
  }
  return (await res.json()) as { text: string; latencyMs: number };
}

export async function synthesizeSpeech(
  text: string,
  voice: VoiceId
): Promise<{ audioUrl: string; latencyMs: number }> {
  const headers = await getBearerHeader();
  const res = await fetch('/api/voice/tts', {
    method: 'POST',
    headers,
    body: JSON.stringify({ text, voice }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Speech synthesis failed.');
  }
  const data = (await res.json()) as { audioBase64: string; mimeType: string; latencyMs: number };
  return {
    audioUrl: `data:${data.mimeType};base64,${data.audioBase64}`,
    latencyMs: data.latencyMs,
  };
}
