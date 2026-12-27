import { useState } from 'react';
import { useGame } from '../engine/store';
import { computeModifiers, incomePerSecond, remoteMessageToShow, streakAtRisk, luckyHour } from '../engine/sim';
import { EVENTS } from '../engine/data/events';
import { formatCash, formatNumber, formatDuration } from '../engine/math';
import { CITY_BY_ID } from '../engine/data/cities';
import { SEASON_BY_ID, seasonEndsAt } from '../engine/data/seasons';

/** Which banner the rotating strip shows: the held one while the pointer or focus is on it, else one every 5 seconds. */
export function stripIndex(now: number, count: number, held: number | null): number {
  if (count <= 0) return 0;
  if (held !== null) return ((held % count) + count) % count;
  return Math.floor(now / 5000) % count;
}

export function Header() {
  const [held, setHeld] = useState<number | null>(null);
  const s = useGame((g) => g.s);
  const now = useGame((g) => g.now);
  const m = computeModifiers(s, now);
  const ips = incomePerSecond(s, m, false);
  const ev = s.event && s.event.endsAt > now ? EVENTS[s.event.kind] : null;
  const boosts = s.boosts.filter((b) => b.endsAt > now);
  const hypeS = s.hype.squish;
  const hypeD = s.hype.doh;
  const season = s.season.id ? SEASON_BY_ID[s.season.id] : null;
  const notice = remoteMessageToShow(s);
  const dismissRemoteMessage = useGame((g) => g.dismissRemoteMessage);
  const requestTab = useGame((g) => g.requestTab);
  const streakRisk = streakAtRisk(s, now);
  // Live banners, in priority order. More than two collapse into one strip that rotates every 5 seconds.
  const banners: { key: string; cls: string; icon: string; title: string; sub: string }[] = [];
  if (notice) banners.push({ key: 'notice', cls: 'notice', icon: '📣', title: 'From the Camp the Line team', sub: notice });
  if (streakRisk) banners.push({ key: 'streak', cls: 'bad', icon: '🔥', title: `${s.dailyStreak}-day streak at risk`, sub: 'Claim today\'s daily on the Hunt tab before midnight.' });
  if (ev) banners.push({ key: 'event', cls: ev.profitMult >= 1 && ev.speedMult >= 1 ? 'good' : 'bad', icon: ev.icon, title: `${ev.name} · ${formatDuration((s.event!.endsAt - now) / 1000)} left`, sub: ev.blurb });
  if (season) banners.push({ key: 'season', cls: 'good', icon: season.icon, title: `${season.name} · ${formatDuration((seasonEndsAt(season, now) - now) / 1000)} left · ${season.tokenIcon} ${s.season.tokens}`, sub: `Seasonal set is dropping. Spend ${season.tokenName} on the Hunt tab.` });
  const lh = luckyHour(now);
  if (lh.active) banners.push({ key: 'lucky', cls: 'good', icon: '🍀', title: `Lucky Hour · ${formatDuration((lh.endsAt - now) / 1000)} left`, sub: 'Pull luck is way up. Spend Clout on the Shelf tab.' });
  else if (lh.startsAt - now < 3600_000) banners.push({ key: 'lucky', cls: 'good', icon: '🍀', title: `Lucky Hour in ${formatDuration((lh.startsAt - now) / 1000)}`, sub: 'One hour of boosted pull luck. Save a few pulls.' });
  if (boosts.length > 0 || m.vip) banners.push({ key: 'boosts', cls: 'good', icon: '⚡', title: [m.vip ? '👑 VIP x2' : '', ...boosts.map((b) => `${b.label} · ${formatDuration((b.endsAt - now) / 1000)}`)].filter(Boolean).join(' · '), sub: 'Boosts running' });

  return (
    <header className="header">
      <div className="wallet">
        <div className="grow">
          <div className="cash">{formatCash(s.cash, s.settings.notation)}</div>
          <div className="ips">📍 {CITY_BY_ID[s.city]?.name.split(',')[0] ?? 'Dayton'} · {formatCash(ips, s.settings.notation)}/sec · market 🍌{hypeS.toFixed(2)}x 🧊{hypeD.toFixed(2)}x</div>
        </div>
        <span className="pill clout">💠 {formatNumber(s.clout)}</span>
        {s.cred > 0 && <span className="pill cred">⭐ {formatNumber(s.cred)}</span>}
        {s.heat >= 40 && <span className="pill" style={{ color: s.heat >= 75 ? 'var(--red)' : 'var(--gold)' }}>🔥 {Math.floor(s.heat)}</span>}
      </div>
      {banners.length > 2 ? (
        (() => {
          const idx = stripIndex(now, banners.length, held);
          const b = banners[idx];
          const step = (d: number) => setHeld(stripIndex(0, banners.length, idx + d));
          return (
            <div className="strip-wrap" onMouseEnter={() => setHeld(idx)} onMouseLeave={() => setHeld(null)} onFocus={() => setHeld((h) => h ?? idx)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(null); }}>
            <div className={`banner ${b.cls} strip`} role={b.key === 'streak' || b.key === 'lucky' ? 'button' : 'group'} aria-label={b.key === 'streak' || b.key === 'lucky' ? undefined : `${b.title}. ${b.sub}`} tabIndex={b.key === 'streak' || b.key === 'lucky' ? 0 : undefined} key={b.key} onClick={b.key === 'streak' ? () => requestTab('hunt') : b.key === 'lucky' ? () => requestTab('shelf') : undefined} onKeyDown={b.key === 'streak' || b.key === 'lucky' ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); requestTab(b.key === 'streak' ? 'hunt' : 'shelf'); } } : undefined} style={b.key === 'streak' || b.key === 'lucky' ? { cursor: 'pointer' } : undefined}>
              <span style={{ fontSize: 22 }}>{b.icon}</span>
              <div className="t">
                <b>{b.title}</b>
                <span className="small">{b.sub}</span>
              </div>
              <span className="dots" aria-label={`${idx + 1} of ${banners.length}`}>{banners.map((x, i) => <i key={x.key} className={i === idx ? 'on' : ''} />)}</span>
              {b.key === 'notice' && <button className="banner-x" aria-label="Dismiss message" onClick={dismissRemoteMessage}>✕</button>}
            </div>
            <div className="strip-nav">
              <button type="button" aria-label="Previous banner" onClick={() => step(-1)}>‹</button>
              <button type="button" aria-label="Next banner" onClick={() => step(1)}>›</button>
            </div>
            </div>
          );
        })()
      ) : banners.filter((b) => b.key !== 'boosts').map((b) => (
        <div className={`banner ${b.cls}`} role={b.key === 'notice' ? 'status' : b.key === 'streak' || b.key === 'lucky' ? 'button' : undefined} tabIndex={b.key === 'streak' || b.key === 'lucky' ? 0 : undefined} key={b.key} style={b.key === 'season' ? { borderColor: 'var(--gold)' } : b.key === 'streak' || b.key === 'lucky' ? { cursor: 'pointer' } : undefined} onClick={b.key === 'streak' ? () => requestTab('hunt') : b.key === 'lucky' ? () => requestTab('shelf') : undefined} onKeyDown={b.key === 'streak' || b.key === 'lucky' ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); requestTab(b.key === 'streak' ? 'hunt' : 'shelf'); } } : undefined}>
          <span style={{ fontSize: 22 }}>{b.icon}</span>
          <div className="t">
            <b>{b.title}</b>
            <span className="small">{b.sub}</span>
          </div>
          {b.key === 'notice' && <button className="banner-x" aria-label="Dismiss message" onClick={dismissRemoteMessage}>✕</button>}
        </div>
      ))}
      {banners.length <= 2 && (boosts.length > 0 || m.vip) && (
        <div className="chips">
          {m.vip && <span className="chip">👑 VIP x{2}</span>}
          {boosts.map((b) => (
            <span key={b.id} className="chip">
              {b.label} · {formatDuration((b.endsAt - now) / 1000)}
            </span>
          ))}
        </div>
      )}
    </header>
  );
}
