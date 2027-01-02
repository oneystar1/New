import { useState, useCallback } from 'react';
import { useGame } from '../engine/store';
import { computeModifiers, tapValue, dailyAvailable, DAILY_REWARDS, highestUnlockedStore, streakShieldReady, nextStreakMilestone, rewardLabel, dailyCalendar, rewardIcon, nextDailyReward, streakRiskLine, reminderNudgeVisible, STREAK_REMINDER_HOUR } from '../engine/sim';
import { requestReminderPermission } from '../platform/native';
import { MISSION_POOL } from '../engine/data/missions';
import { STORE_BY_ID, STORES } from '../engine/data/stores';
import { restockReady, isBanned } from '../engine/restock';
import { formatDuration } from '../engine/math';
import { TUTORIAL } from '../engine/data/tutorial';
import { isConWeekend, conWeekendGoal } from '../engine/sim';
import { Sprite } from '../art/Sprite';
import { StoreSprite } from '../art/Portrait';
import { haptic } from '../platform/native';
import { Leaderboard } from './Leaderboard';
import { SeasonCard } from './SeasonCard';
import { ITEMS } from '../engine/data/items';
import { formatCash } from '../engine/math';

export function HuntTab() {
  const s = useGame((g) => g.s);
  const now = useGame((g) => g.now);
  const tap = useGame((g) => g.tap);
  const huntMeter = useGame((g) => g.huntMeter);
  const claimDailyReward = useGame((g) => g.claimDailyReward);
  const previewDailyReward = useGame((g) => g.previewDailyReward);
  const setSetting = useGame((g) => g.setSetting);
  const snoozeReminderNudge = useGame((g) => g.snoozeReminderNudge);
  const toast = useGame((g) => g.toast);
  // One tap from the evening streak line: ask for permission and switch reminders on (same rules as Settings).
  const remindMe = async () => {
    const p = await requestReminderPermission();
    if (p === 'granted') { setSetting('reminders', true); toast(`Reminders on: streak at ${STREAK_REMINDER_HOUR - 12}pm, restocks, season starts.`, '🔔', 'good'); }
    else if (p === 'denied') toast('Notifications are blocked for this app. Allow them in your device or browser settings.', '🔕', 'bad');
    else toast('Notifications are not available here.', '🔕', 'info');
  };
  const claimMissionReward = useGame((g) => g.claimMissionReward);
  const restockStart = useGame((g) => g.restockStart);
  const onlineBoard = useGame((g) => g.onlineBoard);
  const goal = conWeekendGoal(s, onlineBoard, now);
  const [floats, setFloats] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const m = computeModifiers(s, now);
  const tv = tapValue(s, m);
  const hunting = STORE_BY_ID[highestUnlockedStore(s)];
  const bgItems = ITEMS.filter((i) => i.storeId === hunting.id);
  const daily = dailyAvailable(s, now);
  const nextDay = (s.dailyStreak % DAILY_REWARDS.length) + 1;

  const onTap = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      tap();
      if (s.settings.haptics) haptic.light();
      const rect = e.currentTarget.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setFloats((f) => [...f.slice(-12), { id, x: e.clientX - rect.left, y: e.clientY - rect.top, text: '+' + formatCash(tv) + ' flipped' }]);
      setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 900);
    },
    [tap, tv, s.settings.haptics],
  );

  const nextStep = TUTORIAL.find((t) => !s.tutorialDone.includes(t.id));
  // The checklist card is for players who skipped the tour; the coach bubble covers the tour itself.
  const tutorialOpen = nextStep && s.tutorialDone.length < TUTORIAL.length - 1 && s.tutorialChoice !== 'on' && s.tutorialChoice !== 'pending';

  return (
    <div>
      {isConWeekend(now) && (
        <div className="banner good" style={{ marginBottom: 10 }}>
          <span style={{ fontSize: 22 }}>🎪</span>
          <div className="t"><b>Con Weekend{goal ? ` · beat ${goal.name}` : ''}</b><span className="small">{goal ? `${goal.gap} more unit${goal.gap === 1 ? '' : 's'} this weekend passes ${goal.name} for #${goal.rank}. Trucks are 50% fuller. Camp everything.` : 'Restock trucks are 50% fuller all weekend. Camp everything.'}</span></div>
        </div>
      )}
      <Leaderboard />
      {tutorialOpen && nextStep && (
        <div className="card tutorial">
          <div className="row">
            <div className="ico-lg">🎓</div>
            <div className="grow">
              <h3>Step {s.tutorialDone.length + 1}/{TUTORIAL.length}: {nextStep.text}</h3>
              <div className="sub">{nextStep.hint}</div>
            </div>
            <span className="pill clout">+{nextStep.clout}</span>
          </div>
          <div className="progress mt"><i style={{ width: `${(s.tutorialDone.length / TUTORIAL.length) * 100}%` }} /></div>
        </div>
      )}
      <div className="row between">
        <div>
          <h3 style={{ margin: 0 }} className="row"><StoreSprite id={hunting.id} size={26} /> Hunting at {hunting.name}</h3>
          <div className="small">Tap the shelf to grab and flip at the curb: +{formatCash(tv)} each. Fill the meter to keep one.</div>
        </div>
      </div>
      <div className="shelf" data-tut="shelf" onPointerDown={onTap}>
        <div className="pile-bg" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => <span key={i}><Sprite id={bgItems[(i + 1) % bgItems.length]?.id ?? 'sq_nana'} size={34} /></span>)}
        </div>
        <div className="pile"><Sprite id={bgItems[0]?.id ?? 'sq_nana'} size={140} /></div>
        {floats.map((f) => (
          <span key={f.id} className="float" style={{ left: f.x - 20, top: f.y - 20 }}>{f.text}</span>
        ))}
      </div>
      <div className="progress gold"><i style={{ width: `${Math.min(100, huntMeter * 100)}%` }} /></div>
      <div className="hint">Hunt meter · {Math.floor(huntMeter * 100)}%</div>

      <h2 className="sec">Restock lines</h2>
      {STORES.filter((st) => (s.stores[st.id]?.units ?? 0) > 0).length === 0 && <div className="card center sub">Start a run at a store on the Routes tab to camp its restocks.</div>}
      {STORES.filter((st) => (s.stores[st.id]?.units ?? 0) > 0).map((st) => {
        const ready = restockReady(s, st.id, now);
        const banned = isBanned(s, st.id, now);
        const until = banned ? s.bannedUntil[st.id] : s.restockReadyAt[st.id] ?? 0;
        return (
          <div className="card row" key={st.id}>
            <div className="ico-lg"><StoreSprite id={st.id} size={44} /></div>
            <div className="grow">
              <h3>{st.name}</h3>
              <div className="sub">{banned ? `BANNED · ${formatDuration((until - now) / 1000)} left` : ready ? 'Truck spotted. Line is forming. Grab what the moms leave.' : `Next restock in ${formatDuration((until - now) / 1000)}`}</div>
            </div>
            <button className="btn gold sm" data-tut={ready ? 'camp' : undefined} disabled={!ready} onClick={() => restockStart(st.id)} aria-label={banned ? `Banned from ${st.name}` : ready ? `Camp the ${st.name} restock line` : `${st.name} restock not ready yet`}>{banned ? '🚫' : ready ? '⛺ Camp' : '⏳'}</button>
          </div>
        );
      })}

      <h2 className="sec">Daily login</h2>
      <div className="card row">
        <div className="ico-lg">📅</div>
        <div className="grow">
          <h3>Day {daily ? nextDay : ((s.dailyStreak - 1) % DAILY_REWARDS.length) + 1} · streak {s.dailyStreak}</h3>
          <div className="sub">{daily ? `Today: ${rewardLabel(DAILY_REWARDS[nextDay - 1])}` : 'Claimed. Come back tomorrow for more.'}{streakShieldReady(s, now) ? ' · 🛡️ one missed day is forgiven' : ' · 🛡️ shield recharging'}</div>
          {(() => { const nm = nextStreakMilestone(s.dailyStreak); const left = nm.streak - s.dailyStreak; return <div className="sub" style={{ color: 'var(--gold)' }}>🏆 {left === 1 ? 'Tomorrow' : `${left} days`} to "{nm.label}": +{rewardLabel(nm.reward)}</div>; })()}
        </div>
        <button className="btn mint sm" disabled={!daily} onClick={claimDailyReward} aria-label={daily ? 'Claim daily reward' : 'Daily reward claimed'}>{daily ? 'Claim' : '✓'}</button>
      </div>
      <div className="login-cal" role="list" aria-label="Seven-day login rewards">
        {dailyCalendar(s, now).map((d) => (
          <button key={d.day} type="button" role="listitem" className={`login-day ${d.state}${d.state === 'today' && !daily ? ' just' : ''}`} onClick={() => previewDailyReward(d.day)} aria-label={`Day ${d.day}, ${rewardLabel(d.reward)}, ${d.state === 'claimed' ? 'claimed' : d.state === 'today' ? (daily ? 'today' : 'claimed today') : 'upcoming'}`}>
            <span className="login-ico" key={d.state === 'today' && !daily ? 'done' : 'open'}>{d.state === 'claimed' || (d.state === 'today' && !daily) ? '✓' : rewardIcon(d.reward)}</span>
            <span className="login-lbl">{d.day === 7 ? 'Day 7' : `D${d.day}`}</span>
          </button>
        ))}
      </div>
      {!daily && (() => { const nx = nextDailyReward(s, now); return <div className="small center login-next">Come back tomorrow for {rewardIcon(nx.reward)} {rewardLabel(nx.reward)}.</div>; })()}
      {daily && (() => { const line = streakRiskLine(s, now); return line ? (
        <div className="small center login-next" style={{ color: 'var(--gold)' }}>
          🔥 {line}
          {reminderNudgeVisible(s, now) && (
            <div className="row" style={{ marginTop: 6, justifyContent: 'center', gap: 8 }}>
              <button className="btn sm" onClick={() => void remindMe()}>{new Date(now).getHours() < STREAK_REMINDER_HOUR ? `🔔 Remind me at ${STREAK_REMINDER_HOUR - 12}pm` : '🔔 Remind me tomorrow'}</button>
              <button className="btn ghost sm" onClick={snoozeReminderNudge}>Not tonight</button>
            </div>
          )}
        </div>
      ) : null; })()}

      <SeasonCard />

      <h2 className="sec">Daily missions</h2>
      <div className="card missions">
        {s.missions.map((ms) => {
          const d = MISSION_POOL.find((x) => x.id === ms.id)!;
          const done = ms.progress >= d.target;
          return (
            <div className="m row" key={ms.id}>
              <div className="grow">
                <b>{d.name}</b>
                <div className="sub">{d.blurb} · {Math.min(ms.progress, d.target).toLocaleString(undefined, { maximumFractionDigits: 0 })}/{d.target}</div>
                <div className="progress" style={{ marginTop: 4 }}><i style={{ width: `${Math.min(100, (ms.progress / d.target) * 100)}%` }} /></div>
              </div>
              <button className="btn sm" data-tut={done && !ms.claimed ? 'mission' : undefined} disabled={!done || ms.claimed} onClick={() => claimMissionReward(ms.id)}>
                {ms.claimed ? '✓' : `💠${d.rewardClout}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
