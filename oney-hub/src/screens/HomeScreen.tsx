import { BotChips } from '../components/BotChips';
import { Clock } from '../components/Clock';
import { TopBar } from '../components/TopBar';
import { VerseCard } from '../components/VerseCard';

export function HomeScreen() {
  return (
    <div className="screen-in flex h-full flex-col">
      <TopBar />
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-12">
        <Clock />
        <VerseCard />
      </main>
      <div className="pb-7">
        <BotChips />
      </div>
    </div>
  );
}
