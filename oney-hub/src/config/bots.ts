/** The selectable assistants. Add a bot here and it appears everywhere. */
export type BotId = 'shuri' | 'edith' | 'vision' | 'jarvis' | 'friday';

export interface Bot {
  id: BotId;
  name: string;
  /** One-line speciality shown under the name. */
  role: string;
  /** Sample prompts: shown as suggestion chips and used by the simulated wake word. */
  prompts: string[];
}

export const BOTS: Bot[] = [
  {
    id: 'shuri',
    name: 'Shuri',
    role: 'Maker lab',
    prompts: ['How is the print going?', 'What filament is loaded?', 'Is the workshop ready?'],
  },
  {
    id: 'edith',
    name: 'Edith',
    role: 'Store ops',
    prompts: ['Any new orders today?', 'What needs to ship?', 'How are sales this week?'],
  },
  {
    id: 'vision',
    name: 'Vision',
    role: 'Reflection',
    prompts: ["Read today's verse", 'Give me a thought for the day', 'What time is it?'],
  },
  {
    id: 'jarvis',
    name: 'Jarvis',
    role: 'House systems',
    prompts: ["What's the weather like?", 'Dim the living room lights', 'Give me a status report'],
  },
  {
    id: 'friday',
    name: 'Friday',
    role: 'Day planner',
    prompts: ["What's on today?", 'Play something relaxing', 'Set a 10 minute timer'],
  },
];

export const DEFAULT_BOT: BotId = 'jarvis';

export function getBot(id: BotId): Bot {
  return BOTS.find((b) => b.id === id) ?? BOTS[0];
}
