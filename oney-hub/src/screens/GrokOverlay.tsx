import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { CloseIcon, MicIcon, MicOffIcon, SendIcon } from '../components/Icons';
import { IconButton } from '../components/IconButton';
import { Toggle } from '../components/Toggle';
import { Waveform } from '../components/Waveform';
import { DESIGN_WIDTH } from '../config/apps';
import { getBot } from '../config/bots';
import { BotClientError, createBotClient, type ChatTurn } from '../services/botClient';
import { media } from '../services/media';
import { createSpeech } from '../services/speech';
import { useHub, type AssistantPhase } from '../state/store';

interface Message extends ChatTurn {
  id: number;
  error?: boolean;
}

const PHASE_LABEL: Record<AssistantPhase, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Replying',
};

/** Reveals text a few characters at a time, like a streamed reply. */
function TypedText({ text, onDone }: { text: string; onDone(): void }) {
  const [shown, setShown] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    setShown(0);
    const timer = window.setInterval(() => setShown((n) => Math.min(text.length, n + 3)), 24);
    return () => window.clearInterval(timer);
  }, [text]);

  const finished = shown >= text.length;
  useEffect(() => {
    if (finished) done.current();
  }, [finished]);

  return (
    <>
      {text.slice(0, shown)}
      {shown < text.length && <span className="ml-0.5 inline-block h-[1em] w-[3px] translate-y-1 bg-[var(--status)] [animation:caret_0.8s_steps(1)_infinite]" />}
    </>
  );
}

/**
 * The always-on-top bot drawer. It slides over whatever is on screen, ducks any
 * playing media, runs one conversation, then closes (by tap, Esc, or the
 * auto-dismiss timer) and resumes the media.
 */
export function GrokOverlay() {
  const { assistant, settings, updateSettings, closeAssistant, setPhase, status } = useHub();
  const { open, phase, trigger, session } = assistant;
  const bot = getBot(settings.activeBotId);

  const [messages, setMessages] = useState<Message[]>([]);
  const [partial, setPartial] = useState('');
  const [draft, setDraft] = useState('');
  const [typingId, setTypingId] = useState<number | null>(null);
  /** Bumps whenever the user touches the drawer, which cancels auto-dismiss. */
  const [touched, setTouched] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const client = useMemo(
    () =>
      createBotClient({
        demoMode: settings.demoMode,
        liveBackend: settings.liveBackend,
        grokBaseUrl: settings.grokBaseUrl,
        grokApiKey: settings.grokApiKey,
        grokModel: settings.grokModel,
        webhookUrl: settings.webhookUrl,
        webhookToken: settings.webhookToken,
      }),
    [settings.demoMode, settings.liveBackend, settings.grokBaseUrl, settings.grokApiKey, settings.grokModel, settings.webhookUrl, settings.webhookToken],
  );
  const speech = useMemo(() => createSpeech({ speakReplies: settings.speakReplies }), [settings.speakReplies]);
  useEffect(() => () => {
    speech.stt.stop();
    speech.tts.stop();
  }, [speech]);

  const submit = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      speech.stt.stop();
      speech.tts.stop();
      abortRef.current?.abort();
      const abort = new AbortController();
      abortRef.current = abort;

      const history: ChatTurn[] = messagesRef.current.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
      setPartial('');
      setDraft('');
      setTypingId(null);
      setMessages((m) => [...m, { id: nextId.current++, role: 'user', content: text }]);
      setPhase('thinking');

      try {
        const reply = await client.send({
          botId: bot.id,
          message: text,
          userName: settings.userName,
          history,
          signal: abort.signal,
        });
        if (abort.signal.aborted) return;
        const id = nextId.current++;
        setMessages((m) => [...m, { id, role: 'assistant', content: reply.text }]);
        setTypingId(id);
        setPhase('speaking');
        void speech.tts.speak(reply.text);
      } catch (err) {
        if (abort.signal.aborted) return;
        const content = err instanceof BotClientError ? err.message : 'Something went wrong talking to the bot.';
        setMessages((m) => [...m, { id: nextId.current++, role: 'assistant', content, error: true }]);
        setPhase('idle');
      }
    },
    [bot.id, client, setPhase, settings.userName, speech],
  );

  /** Start listening. With the simulated recogniser, `phrase` is what it "hears". */
  const listen = useCallback(
    (phrase?: string) => {
      if (settings.micMuted) return;
      speech.tts.stop();
      setPartial('');
      setPhase('listening');
      speech.stt.start({ onPartial: setPartial, onFinal: (text) => void submit(text) }, { simulatedPhrase: phrase });
    },
    [settings.micMuted, setPhase, speech, submit],
  );

  // Open / close lifecycle. Keyed on `session` so each opening starts clean.
  const listenRef = useRef(listen);
  listenRef.current = listen;
  useEffect(() => {
    if (!open) return;
    void media.duck();
    setMessages([]);
    setPartial('');
    setDraft('');
    setTypingId(null);
    setTouched(0);
    if (trigger === 'wake') {
      const prompts = getBot(settings.activeBotId).prompts;
      listenRef.current(prompts[Math.floor(Math.random() * prompts.length)]);
    } else {
      listenRef.current();
    }
    // Only pull up the keyboard focus for the keyboard shortcut; on the
    // touchscreen, focusing would pop the on-screen keyboard uninvited.
    if (trigger === 'key') window.setTimeout(() => inputRef.current?.focus(), 80);

    return () => {
      abortRef.current?.abort();
      speech.stt.stop();
      speech.tts.stop();
      inputRef.current?.blur();
      void media.restore();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, session]);

  // Muting the mic mid-listen stops listening straight away.
  useEffect(() => {
    if (open && settings.micMuted && phase === 'listening') {
      speech.stt.stop();
      setPartial('');
      setPhase('idle');
    }
  }, [open, settings.micMuted, phase, speech, setPhase]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, partial]);

  // Auto-dismiss once a reply has finished, unless the user has interacted since.
  const hasReply = messages.some((m) => m.role === 'assistant' && !m.error);
  const autoDismiss =
    open && phase === 'idle' && hasReply && typingId === null && touched === 0 && !draft && settings.autoDismissSeconds > 0;
  useEffect(() => {
    if (!autoDismiss) return;
    const timer = window.setTimeout(closeAssistant, settings.autoDismissSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [autoDismiss, closeAssistant, settings.autoDismissSeconds]);

  const onReplyTyped = useCallback(() => {
    setTypingId(null);
    setTouched(0);
    setPhase('idle');
  }, [setPhase]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit(draft);
  };

  const busy = phase === 'thinking';
  const empty = messages.length === 0 && !partial;
  const phaseLabel = status === 'muted' && phase !== 'thinking' && phase !== 'speaking' ? 'Mic muted' : PHASE_LABEL[phase];

  return (
    <div className={`absolute inset-0 z-40 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      {/* Scrim: tap anywhere outside the drawer to close */}
      <div
        onClick={closeAssistant}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />

      <section
        role="dialog"
        aria-label={`${bot.name} assistant`}
        onPointerDown={() => setTouched((n) => n + 1)}
        onKeyDown={() => setTouched((n) => n + 1)}
        className={`glow absolute inset-x-6 bottom-6 flex h-[680px] flex-col overflow-hidden rounded-[40px] bg-[#10151b]/[0.97] transition-transform duration-[440ms] ease-[cubic-bezier(0.2,0.85,0.2,1)] ${
          open ? 'translate-y-0' : 'translate-y-[calc(100%+48px)]'
        }`}
      >
        {/* Auto-dismiss countdown */}
        <div className="h-[3px] w-full">
          {autoDismiss && (
            <div
              className="h-full origin-left bg-[var(--status)] opacity-70"
              style={{ animation: `countdown ${settings.autoDismissSeconds}s linear forwards` }}
            />
          )}
        </div>

        <header className="flex items-center justify-between px-10 pt-6">
          <div className="flex items-center gap-5">
            <span className="grid h-[68px] w-[68px] place-items-center rounded-[20px] border border-[color-mix(in_srgb,var(--status)_60%,transparent)] bg-[color-mix(in_srgb,var(--status)_12%,transparent)] font-mono text-[30px] font-semibold text-status">
              {bot.name[0]}
            </span>
            <div>
              <h2 className="text-[40px] font-medium leading-none tracking-tight">{bot.name}</h2>
              <div className="mt-2 flex items-center gap-3">
                <span className="status-dot !h-[10px] !w-[10px]" />
                <span className="text-status font-mono text-[16px] font-medium uppercase tracking-[0.22em]">{phaseLabel}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-4">
              <span className="text-right">
                <span className="block text-[20px] font-medium">Demo Mode</span>
                <span className="block font-mono text-[13px] uppercase tracking-[0.14em] text-fog">
                  {settings.demoMode ? 'Simulated replies' : settings.liveBackend === 'grok' ? `Live · ${settings.grokModel}` : 'Live webhook'}
                </span>
              </span>
              <Toggle label="Demo Mode" checked={settings.demoMode} onChange={(demoMode) => updateSettings({ demoMode })} />
            </label>
            <IconButton label="Close" onClick={closeAssistant}>
              <CloseIcon />
            </IconButton>
          </div>
        </header>

        <div className="mt-2 flex justify-center">
          <Waveform phase={phase} width={DESIGN_WIDTH - 48 - 80} height={132} running={open} />
        </div>

        {/* Transcript */}
        <div ref={scrollRef} className="thin-scroll min-h-0 flex-1 overflow-y-auto px-10 pb-2" aria-live="polite">
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-[32px] font-light text-snow">
                {settings.micMuted ? 'The mic is muted. Type a question below.' : `Ask ${bot.name} anything.`}
              </p>
              <p className="mt-2 text-[20px] text-fog">
                {settings.demoMode
                  ? 'Demo Mode: tap a suggestion to simulate speaking, or type below.'
                  : 'Type below, or tap a suggestion.'}
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-4">
                {bot.prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => (settings.micMuted ? void submit(prompt) : listen(prompt))}
                    className="tap h-[64px] rounded-full border border-line bg-graphite px-7 text-[21px] text-snow hover:border-cyan/50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-[1500px] flex-col gap-5 py-2">
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="self-end rounded-[24px] rounded-br-lg border border-line bg-graphite px-7 py-4 text-[26px] text-snow">
                    {m.content}
                  </div>
                ) : (
                  <div key={m.id} className="max-w-[1240px] self-start">
                    <div className={`label !text-[13px] ${m.error ? 'text-danger' : 'text-status'}`}>
                      {m.error ? 'Connection problem' : bot.name}
                    </div>
                    <p className={`mt-1.5 text-[32px] font-light leading-[1.4] text-pretty ${m.error ? 'text-fog' : 'text-snow'}`}>
                      {m.id === typingId ? <TypedText text={m.content} onDone={onReplyTyped} /> : m.content}
                    </p>
                  </div>
                ),
              )}
              {partial && (
                <div className="self-end rounded-[24px] rounded-br-lg border border-dashed border-[color-mix(in_srgb,var(--status)_50%,transparent)] px-7 py-4 text-[26px] text-fog">
                  {partial}
                  <span className="ml-1 inline-block h-[1em] w-[3px] translate-y-1 bg-[var(--status)] [animation:caret_0.8s_steps(1)_infinite]" />
                </div>
              )}
              {busy && <div className="label self-start text-amber">{bot.name} is thinking…</div>}
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={onSubmit} className="flex items-center gap-4 px-10 pb-8 pt-3">
          <IconButton
            label={settings.micMuted ? 'Microphone is muted' : 'Listen'}
            tone={settings.micMuted ? 'danger' : 'default'}
            active={phase === 'listening'}
            disabled={settings.micMuted || busy}
            onClick={() => listen()}
            size={76}
          >
            {settings.micMuted ? <MicOffIcon /> : <MicIcon />}
          </IconButton>
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${bot.name}…`}
            aria-label={`Message ${bot.name}`}
            enterKeyHint="send"
            autoComplete="off"
            className="h-[76px] min-w-0 flex-1 rounded-full border border-line bg-ink/80 px-8 text-[25px] text-snow outline-none placeholder:text-dim focus:border-cyan/60"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || busy}
            className="tap grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full bg-cyan text-ink disabled:bg-line disabled:text-dim"
          >
            <SendIcon />
          </button>
        </form>
      </section>
    </div>
  );
}
