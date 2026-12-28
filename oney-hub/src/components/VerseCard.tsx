import { useState } from 'react';
import verses from '../data/verses.json';
import { useNow } from '../hooks/useNow';
import { ShuffleIcon } from './Icons';

function dayOfYear(d: Date): number {
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86_400_000);
}

/** One verse per day from src/data/verses.json; the button steps to another one. */
export function VerseCard() {
  const now = useNow(60_000);
  const [offset, setOffset] = useState(0);
  const verse = verses[(dayOfYear(now) + offset) % verses.length];

  return (
    <section className="surface relative w-[1180px] overflow-hidden rounded-[28px] py-8 pl-12 pr-8">
      <span className="absolute inset-y-7 left-0 w-[3px] rounded-full bg-cyan shadow-[0_0_18px_var(--color-cyan)]" />
      <div className="flex items-start gap-8">
        <div className="min-w-0 flex-1">
          <div className="label">{offset === 0 ? 'Verse of the day' : 'Another verse'}</div>
          <blockquote key={verse.ref} className="fade-in mt-4 text-[30px] font-light leading-[1.42] text-snow text-pretty">
            {verse.text}
          </blockquote>
          <div className="mt-4 font-mono text-[19px] font-medium tracking-[0.08em] text-cyan">{verse.ref}</div>
        </div>
        <button
          type="button"
          aria-label="Show another verse"
          onClick={() => setOffset((o) => o + 1)}
          className="tap grid h-[72px] w-[72px] shrink-0 place-items-center rounded-2xl border border-line text-fog hover:text-snow"
        >
          <ShuffleIcon />
        </button>
      </div>
    </section>
  );
}
