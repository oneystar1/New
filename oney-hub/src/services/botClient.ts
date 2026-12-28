/**
 * Bot client: the single seam between the UI and "whatever answers the question".
 *
 *   Demo Mode ON   -> DemoBotClient: canned, per-bot replies with realistic latency.
 *   Demo Mode OFF  -> GrokBotClient: calls xAI's chat API directly with your API key, or
 *                     WebhookBotClient: POSTs to your own webhook with a Bearer token.
 *
 * GrokBotClient speaks the OpenAI-style chat API (`POST <base>/chat/completions`), so
 * the same client also works with any compatible server by changing the base URL.
 *
 * Webhook contract (adjust `buildPayload` / `extractReply` to match your endpoint):
 *
 *   POST <webhookUrl>
 *   Authorization: Bearer <token>
 *   Content-Type: application/json
 *   { "bot": "jarvis", "botName": "Jarvis", "message": "...", "user": "Adam",
 *     "history": [{ "role": "user" | "assistant", "content": "..." }],
 *     "source": "oney-hub", "timestamp": "2026-01-01T12:00:00.000Z" }
 *
 *   Response: plain text, or JSON with the reply in one of
 *   reply | text | message | output | response | answer | content,
 *   or the OpenAI-style choices[0].message.content.
 */
import { getBot, type BotId } from '../config/bots';
import { demoReply } from './demoReplies';
import { platform } from './platform';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface BotRequest {
  botId: BotId;
  message: string;
  userName: string;
  history: ChatTurn[];
  signal?: AbortSignal;
}

export interface BotReply {
  text: string;
  source: 'demo' | 'grok' | 'webhook';
}

export interface BotClient {
  readonly kind: BotReply['source'];
  send(req: BotRequest): Promise<BotReply>;
}

export interface BotClientConfig {
  demoMode: boolean;
  liveBackend: 'grok' | 'webhook';
  grokBaseUrl: string;
  grokApiKey: string;
  grokModel: string;
  webhookUrl: string;
  webhookToken: string;
}

export class BotClientError extends Error {}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

interface HttpResult {
  ok: boolean;
  status: number;
  body: string;
}

/** JSON over HTTP. In Electron the main process makes the call, so CORS does not apply. */
async function httpJson(req: {
  url: string;
  method?: 'GET' | 'POST';
  token?: string;
  payload?: unknown;
  signal?: AbortSignal;
}): Promise<HttpResult> {
  const method = req.method ?? 'POST';
  if (platform.bridge) {
    const result = await platform.bridge.botWebhook({ url: req.url, method, token: req.token || undefined, payload: req.payload });
    if (req.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    return result;
  }
  try {
    const res = await fetch(req.url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(req.token ? { Authorization: `Bearer ${req.token}` } : {}),
      },
      body: method === 'GET' ? undefined : JSON.stringify(req.payload),
      signal: req.signal,
    });
    return { ok: res.ok, status: res.status, body: await res.text() };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return { ok: false, status: 0, body: err instanceof Error ? err.message : String(err) };
  }
}

/** Pulls a readable message out of an API error body. */
function errorDetail(result: HttpResult): string {
  if (!result.status) return result.body || 'no connection';
  try {
    const data = JSON.parse(result.body) as { error?: string | { message?: string }; message?: string };
    const msg = typeof data.error === 'string' ? data.error : (data.error?.message ?? data.message);
    if (msg) return `HTTP ${result.status}: ${msg.slice(0, 200)}`;
  } catch {
    /* not JSON */
  }
  return `HTTP ${result.status}`;
}

// ------------------------------------------------------------------ demo

export class DemoBotClient implements BotClient {
  readonly kind = 'demo';

  async send(req: BotRequest): Promise<BotReply> {
    await sleep(900 + Math.random() * 900, req.signal);
    return { text: demoReply(req.botId, req.message, req.userName), source: 'demo' };
  }
}

// ------------------------------------------------------------------ xAI Grok (OpenAI-style chat API)

function joinUrl(base: string, path: string): string {
  return `${base.trim().replace(/\/+$/, '')}/${path}`;
}

/** The system prompt gives each bot its voice and keeps answers short enough to speak. */
export function buildSystemPrompt(botId: BotId, userName: string, now = new Date()): string {
  const bot = getBot(botId);
  const when = now.toLocaleString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  return [
    `You are ${bot.name}, a voice assistant on a smart home touchscreen called Oney Hub.`,
    `Personality: ${bot.persona}`,
    `You are talking with ${userName || 'the user'}. It is ${when} where they are.`,
    'Your reply is shown in large text and may be read aloud, so answer in one to three short sentences of plain text. No markdown, lists, headings or emoji.',
    'You cannot control devices or see live store or printer data yet. If asked to do that, say so briefly instead of pretending.',
  ].join('\n');
}

export class GrokBotClient implements BotClient {
  readonly kind = 'grok';

  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async send(req: BotRequest): Promise<BotReply> {
    if (!this.apiKey.trim()) {
      throw new BotClientError('No xAI API key set. Add one in Settings, or turn Demo Mode on.');
    }
    const result = await httpJson({
      url: joinUrl(this.baseUrl, 'chat/completions'),
      token: this.apiKey,
      signal: req.signal,
      payload: {
        model: this.model,
        stream: false,
        messages: [
          { role: 'system', content: buildSystemPrompt(req.botId, req.userName) },
          ...req.history,
          { role: 'user', content: req.message },
        ],
      },
    });
    if (!result.ok) {
      if (result.status === 401 || result.status === 403) {
        throw new BotClientError('xAI did not accept the API key. Check it in Settings.');
      }
      throw new BotClientError(`Grok did not answer (${errorDetail(result)}).`);
    }
    const text = extractReply(result.body);
    if (!text) throw new BotClientError('Grok returned an empty reply.');
    return { text, source: 'grok' };
  }
}

/** Asks the API which models this key can use. Used by the "Test connection" button. */
export async function listGrokModels(baseUrl: string, apiKey: string): Promise<string[]> {
  if (!apiKey.trim()) throw new BotClientError('Enter an API key first.');
  const result = await httpJson({ url: joinUrl(baseUrl, 'models'), method: 'GET', token: apiKey });
  if (!result.ok) {
    if (result.status === 401 || result.status === 403) throw new BotClientError('The API key was not accepted.');
    throw new BotClientError(`Could not reach the API (${errorDetail(result)}).`);
  }
  try {
    const data = JSON.parse(result.body) as { data?: { id?: string }[] };
    return (data.data ?? []).map((m) => m.id).filter((id): id is string => !!id);
  } catch {
    throw new BotClientError('The API answered, but not with a model list.');
  }
}

// ------------------------------------------------------------------ webhook

function buildPayload(req: BotRequest) {
  return {
    bot: req.botId,
    botName: getBot(req.botId).name,
    message: req.message,
    user: req.userName,
    history: req.history,
    source: 'oney-hub',
    timestamp: new Date().toISOString(),
  };
}

const REPLY_KEYS = ['reply', 'text', 'message', 'output', 'response', 'answer', 'content'];

export function extractReply(body: string): string {
  const trimmed = body.trim();
  let data: unknown;
  try {
    data = JSON.parse(trimmed);
  } catch {
    return trimmed; // plain-text response
  }
  const pick = (value: unknown, depth = 0): string | null => {
    if (typeof value === 'string') return value;
    if (!value || typeof value !== 'object' || depth > 3) return null;
    if (Array.isArray(value)) return value.length ? pick(value[0], depth + 1) : null;
    const obj = value as Record<string, unknown>;
    if (Array.isArray(obj.choices)) {
      const found = pick(obj.choices[0], depth + 1);
      if (found) return found;
    }
    for (const key of REPLY_KEYS) {
      const found = key in obj ? pick(obj[key], depth + 1) : null;
      if (found) return found;
    }
    return 'data' in obj ? pick(obj.data, depth + 1) : null;
  };
  return (pick(data) ?? trimmed).trim();
}

export class WebhookBotClient implements BotClient {
  readonly kind = 'webhook';

  constructor(
    private readonly url: string,
    private readonly token: string,
  ) {}

  async send(req: BotRequest): Promise<BotReply> {
    if (!this.url.trim()) {
      throw new BotClientError('No webhook URL set. Add one in Settings, or turn Demo Mode on.');
    }
    const result = await httpJson({ url: this.url, token: this.token, payload: buildPayload(req), signal: req.signal });
    if (!result.ok) throw new BotClientError(`The bot webhook did not answer (${errorDetail(result)}).`);
    const text = extractReply(result.body);
    if (!text) throw new BotClientError('The bot webhook returned an empty reply.');
    return { text, source: 'webhook' };
  }
}

export function createBotClient(config: BotClientConfig): BotClient {
  if (config.demoMode) return new DemoBotClient();
  return config.liveBackend === 'webhook'
    ? new WebhookBotClient(config.webhookUrl, config.webhookToken)
    : new GrokBotClient(config.grokBaseUrl, config.grokApiKey, config.grokModel);
}
