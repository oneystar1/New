/**
 * Speech interfaces.
 *
 * The UI only depends on these two interfaces. Today they are backed by a
 * simulated recogniser and the browser's speech synthesis; on the Pi, swap in
 * implementations that call local services, for example:
 *
 *   SpeechToText -> faster-whisper behind a small HTTP/WebSocket server
 *                   (stream mic PCM in, emit partial + final transcripts)
 *   TextToSpeech -> Piper (`POST /tts` returns WAV, play it with <audio>)
 *
 * Wire the real implementations in `createSpeech()` at the bottom of this file.
 */
export interface SttHandlers {
  onPartial(text: string): void;
  onFinal(text: string): void;
}

export interface SpeechToText {
  /** True when the engine can hear a real microphone. */
  readonly live: boolean;
  /** `simulatedPhrase` is only used by the simulated engine. */
  start(handlers: SttHandlers, opts?: { simulatedPhrase?: string }): void;
  stop(): void;
}

export interface TextToSpeech {
  speak(text: string): Promise<void>;
  stop(): void;
}

/** "Hears" a phrase by revealing it word by word, like a streaming transcript. */
export class SimulatedSpeechToText implements SpeechToText {
  readonly live = false;
  private timers: number[] = [];

  start(handlers: SttHandlers, opts?: { simulatedPhrase?: string }): void {
    this.stop();
    const phrase = opts?.simulatedPhrase;
    if (!phrase) return; // nothing to hear: the drawer just shows the listening state
    const words = phrase.split(' ');
    let at = 650;
    words.forEach((_, i) => {
      at += 140 + Math.random() * 160;
      this.timers.push(window.setTimeout(() => handlers.onPartial(words.slice(0, i + 1).join(' ')), at));
    });
    this.timers.push(window.setTimeout(() => handlers.onFinal(phrase), at + 600));
  }

  stop(): void {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
  }
}

/** Uses the OS voices through the Web Speech API (fine on desktop; use Piper on the Pi). */
export class BrowserTextToSpeech implements TextToSpeech {
  speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve();
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.02;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  }

  stop(): void {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
}

export class SilentTextToSpeech implements TextToSpeech {
  speak(): Promise<void> {
    return Promise.resolve();
  }
  stop(): void {}
}

export function createSpeech(opts: { speakReplies: boolean }): { stt: SpeechToText; tts: TextToSpeech } {
  return {
    stt: new SimulatedSpeechToText(),
    tts: opts.speakReplies ? new BrowserTextToSpeech() : new SilentTextToSpeech(),
  };
}
