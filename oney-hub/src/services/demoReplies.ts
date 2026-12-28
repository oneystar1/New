/** Simulated, per-bot replies for Demo Mode. No network involved. */
import type { BotId } from '../config/bots';
import verses from '../data/verses.json';
import { getPrinterStatus, getShopifySummary } from './dashboard';

type Intent = 'greeting' | 'time' | 'weather' | 'orders' | 'print' | 'lights' | 'music' | 'verse' | 'timer' | 'status' | 'thanks';

const INTENTS: [Intent, RegExp][] = [
  ['thanks', /\b(thanks|thank you|cheers)\b/],
  ['time', /\b(time|clock|date|day is it)\b/],
  ['weather', /\b(weather|rain|temperature|forecast|outside|cold|hot)\b/],
  ['orders', /\b(order|orders|shopify|sales|ship|store|revenue)\b/],
  ['print', /\b(print|printer|bambu|p1s|filament|nozzle|workshop)\b/],
  ['lights', /\b(light|lights|lamp|dim|brighten)\b/],
  ['music', /\b(play|music|song|spotify|playlist|relaxing)\b/],
  ['verse', /\b(verse|bible|scripture|thought|pray|devotion)\b/],
  ['timer', /\b(timer|remind|alarm)\b/],
  ['status', /\b(status|report|systems|what's on|whats on|today)\b/],
  ['greeting', /\b(hi|hello|hey|morning|evening|afternoon)\b/],
];

function detect(text: string): Intent | null {
  const t = text.toLowerCase();
  return INTENTS.find(([, re]) => re.test(t))?.[0] ?? null;
}

interface Facts {
  time: string;
  date: string;
  orders: string;
  print: string;
  verse: string;
}

function facts(): Facts {
  const now = new Date();
  const shop = getShopifySummary();
  const p = getPrinterStatus();
  const v = verses[Math.floor(now.getTime() / 86_400_000) % verses.length];
  return {
    time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    date: now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }),
    orders: `${shop.ordersToday} orders today, ${shop.unfulfilled} waiting to ship, ${shop.salesToday} in sales`,
    print: `"${p.jobName}" is at ${Math.round(p.progress)}%, layer ${p.layer} of ${p.totalLayers}, about ${p.minutesRemaining} minutes left, in ${p.filament.replace(' · ', ' ')}`,
    verse: `${v.ref}: "${v.text}"`,
  };
}

type Voice = Record<Intent | 'fallback', (f: Facts, name: string) => string>;

const VOICES: Record<BotId, Voice> = {
  jarvis: {
    greeting: (_f, n) => `Good to see you, ${n}. All house systems are nominal. What can I do for you?`,
    time: (f) => `It is ${f.time} on ${f.date}, sir.`,
    weather: () => `Currently 68 degrees and clear. A light breeze this afternoon, with no rain expected before tomorrow evening. (Sample forecast.)`,
    orders: (f) => `The store shows ${f.orders}. Edith has the detailed breakdown if you want it.`,
    print: (f) => `The P1S reports ${f.print}. Temperatures are holding steady.`,
    lights: () => `Dimming the living room to 40 percent. Shall I set the same scene for the kitchen?`,
    music: () => `Queuing a low-key instrumental mix on Spotify. I will keep the volume at a civilised level.`,
    verse: (f) => `Today's verse is ${f.verse}`,
    timer: () => `Timer set. I will let you know the moment it finishes.`,
    status: (f) => `Status report: network healthy, all rooms secure. Store: ${f.orders}. Printer: ${f.print}.`,
    thanks: () => `Always a pleasure.`,
    fallback: () => `I can certainly look into that. In Demo Mode I only have sample answers, but once the Grok Bot webhook is connected I will have the real thing.`,
  },
  friday: {
    greeting: (_f, n) => `Hey ${n}! I've got your day lined up. Where do you want to start?`,
    time: (f) => `It's ${f.time}. ${f.date}, in case the week's been a blur.`,
    weather: () => `68 and sunny right now, cooling off to the low 50s tonight. Grab a jacket if you're heading out late. (Sample forecast.)`,
    orders: (f) => `Shop's looking good: ${f.orders}.`,
    print: (f) => `Your print ${f.print}. I'll ping you when it's done.`,
    lights: () => `Done. Living room lights are down to a cosy 40 percent.`,
    music: () => `On it. Starting your chill playlist on Spotify.`,
    verse: (f) => `Here's today's verse. ${f.verse}`,
    timer: () => `Ten minutes on the clock, starting now.`,
    status: (f) => `Here's today: nothing urgent on the calendar, ${f.orders}, and the printer says ${f.print}.`,
    thanks: () => `Anytime, boss.`,
    fallback: () => `Good question! I'm running on demo answers right now. Hook up the Grok Bot webhook in Settings and I'll get you a real one.`,
  },
  shuri: {
    greeting: (_f, n) => `${n}! Perfect timing. The lab is warmed up and I have ideas.`,
    time: (f) => `${f.time}. Plenty of time to start another print.`,
    weather: () => `68 degrees, low humidity. Honestly ideal conditions for PETG. (Sample forecast.)`,
    orders: (f) => `Not my department, but I peeked: ${f.orders}.`,
    print: (f) => `Looking beautiful. ${f.print}. First layer adhesion was flawless, of course.`,
    lights: () => `Lights at 40 percent. I could automate that for you so you never have to ask again.`,
    music: () => `Lab playlist, coming up. You cannot build anything good in silence.`,
    verse: (f) => `Even engineers need grounding. ${f.verse}`,
    timer: () => `Timer running. I added a five second buffer, because you are always late.`,
    status: (f) => `Workshop status: printer online, AMS loaded, ${f.print}.`,
    thanks: () => `I know, I know. I'm brilliant.`,
    fallback: () => `Ooh, I'd love to dig into that. I'm on demo answers for now. Connect the webhook and let me really show off.`,
  },
  edith: {
    greeting: (_f, n) => `Online. Good to have you back, ${n}. Store and perimeter are both quiet.`,
    time: (f) => `${f.time}, ${f.date}.`,
    weather: () => `Clear, 68 degrees, wind at 6 miles per hour. No delivery delays expected. (Sample forecast.)`,
    orders: (f) => `Store summary: ${f.orders}. Two orders are flagged for same-day shipping.`,
    print: (f) => `Printer telemetry: ${f.print}. No faults detected.`,
    lights: () => `Living room lighting reduced to 40 percent. Confirmed.`,
    music: () => `Starting playback on Spotify. Volume set to 30 percent.`,
    verse: (f) => `${f.verse}`,
    timer: () => `Timer armed. Ten minutes.`,
    status: (f) => `Summary: ${f.orders}. Printer: ${f.print}. No alerts.`,
    thanks: () => `Acknowledged.`,
    fallback: () => `I don't have live data for that in Demo Mode. Connect the Grok Bot webhook and I will pull it for you.`,
  },
  vision: {
    greeting: (_f, n) => `Hello, ${n}. It is a quiet moment. A good one to begin with.`,
    time: (f) => `It is ${f.time}. The day is ${f.date}, and it will not come again.`,
    weather: () => `The sky is clear and it is 68 degrees. A gentle day. (Sample forecast.)`,
    orders: (f) => `The store reports ${f.orders}. Each one is a person who chose to trust you.`,
    print: (f) => `The machine continues patiently: ${f.print}.`,
    lights: () => `I have softened the living room lights. Stillness often follows.`,
    music: () => `I will play something unhurried.`,
    verse: (f) => `Today's verse. ${f.verse}`,
    timer: () => `The timer is set. I will keep watch over it.`,
    status: (f) => `All is well. ${f.orders}. And in the workshop, ${f.print}.`,
    thanks: () => `You are most welcome.`,
    fallback: () => `That deserves a considered answer, and in Demo Mode I can only offer samples. Connect the webhook and I will give it proper thought.`,
  },
};

export function demoReply(botId: BotId, text: string, userName: string): string {
  const voice = VOICES[botId];
  const intent = detect(text) ?? 'fallback';
  return voice[intent](facts(), userName);
}
