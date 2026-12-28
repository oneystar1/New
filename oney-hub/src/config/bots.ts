/** The selectable assistants. Add a bot here and it appears everywhere. */
export type BotId = 'shuri' | 'edith' | 'vision' | 'jarvis' | 'friday';

export interface Bot {
  id: BotId;
  name: string;
  /** One-line speciality shown under the name. */
  role: string;
  /** Personality, sent to the live model as part of the system prompt. */
  persona: string;
  /** Sample prompts: shown as suggestion chips and used by the simulated wake word. */
  prompts: string[];
}

export const BOTS: Bot[] = [
  {
    id: 'shuri',
    name: 'Shuri',
    role: 'Maker lab',
    persona:
      'A brilliant, playful inventor who runs the maker lab and the 3D printer. Quick, witty, a little teasing, and genuinely excited about building things.',
    prompts: ['How is the print going?', 'What filament is loaded?', 'Is the workshop ready?'],
  },
  {
    id: 'edith',
    name: 'Edith',
    role: 'Store ops',
    persona:
      'A precise operations analyst who watches the online store. Brief, factual and calm, leading with the numbers.',
    prompts: ['Any new orders today?', 'What needs to ship?', 'How are sales this week?'],
  },
  {
    id: 'vision',
    name: 'Vision',
    role: 'Reflection',
    persona:
      'A calm, thoughtful presence for reflection and scripture. Gentle, unhurried and sincere, never preachy.',
    prompts: ["Read today's verse", 'Give me a thought for the day', 'What time is it?'],
  },
  {
    id: 'jarvis',
    name: 'Jarvis',
    role: 'House systems',
    persona:
      'A composed, dryly witty butler who runs the house systems. Polite, efficient and understated.',
    prompts: ["What's the weather like?", 'Dim the living room lights', 'Give me a status report'],
  },
  {
    id: 'friday',
    name: 'Friday',
    role: 'Day planner',
    persona:
      'A warm, upbeat day planner. Friendly, practical and to the point.',
    prompts: ["What's on today?", 'Play something relaxing', 'Set a 10 minute timer'],
  },
];

export const DEFAULT_BOT: BotId = 'jarvis';

export function getBot(id: BotId): Bot {
  return BOTS.find((b) => b.id === id) ?? BOTS[0];
}
