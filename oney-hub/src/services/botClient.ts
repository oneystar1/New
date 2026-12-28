/**
 * Bot client: the single seam between the UI and "whatever answers the question".
 *
 *   Demo Mode ON   -> DemoBotClient: canned, per-bot replies with realistic latency.
 *   Demo Mode OFF  -> WebhookBotClient: POSTs to your Grok Bot webhook with a Bearer token.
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
  source: 'demo' | 'webhook';
}

export interface BotClient {
  readonly kind: 'demo' | 'webhook';
  send(req: BotRequest): Promise<BotReply>;
}

export interface BotClientConfig {
  demoMode: boolean;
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

export class DemoBotClient implements BotClient {
  readonly kind = 'demo';

  async send(req: BotRequest): Promise<BotReply> {
    await sleep(900 + Math.random() * 900, req.signal);
    return { text: demoReply(req.botId, req.message, req.userName), source: 'demo' };
  }
}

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
    const payload = buildPayload(req);
    let result: { ok: boolean; status: number; body: string };

    if (platform.bridge) {
      // Electron: the main process makes the call, so CORS does not apply.
      result = await platform.bridge.botWebhook({ url: this.url, token: this.token || undefined, payload });
      if (req.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    } else {
      try {
        const res = await fetch(this.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
          },
          body: JSON.stringify(payload),
          signal: req.signal,
        });
        result = { ok: res.ok, status: res.status, body: await res.text() };
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') throw err;
        result = { ok: false, status: 0, body: err instanceof Error ? err.message : String(err) };
      }
    }

    if (!result.ok) {
      const detail = result.status ? `HTTP ${result.status}` : result.body;
      throw new BotClientError(`The bot webhook did not answer (${detail}).`);
    }
    const text = extractReply(result.body);
    if (!text) throw new BotClientError('The bot webhook returned an empty reply.');
    return { text, source: 'webhook' };
  }
}

export function createBotClient(config: BotClientConfig): BotClient {
  return config.demoMode ? new DemoBotClient() : new WebhookBotClient(config.webhookUrl, config.webhookToken);
}
