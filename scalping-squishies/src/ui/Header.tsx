import { useGame } from '../engine/store';
import { computeModifiers, incomePerSecond, remoteMessageToShow, streakAtRisk } from '../engine/sim';
import { EVENTS } from '../engine/data/events';
import { formatCash, formatNumber, formatDuration } from '../engine/math';
import { CITY_BY_ID } from '../engine/data/cities';
import { SEASON_BY_ID, seasonEndsAt } from '../engine/data/seasons';

export function Header() {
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
          const idx = Math.floor(now / 5000) % banners.length;
          const b = banners[idx];
          return (
            <div className={`banner ${b.cls} strip`} role={b.key === 'streak' ? 'button' : 'status'} tabIndex={b.key === 'streak' ? 0 : undefined} key={b.key} onClick={b.key === 'streak' ? () => requestTab('hunt') : undefined} onKeyDown={b.key === 'streak' ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); requestTab('hunt'); } } : undefined} style={b.key === 'streak' ? { cursor: 'pointer' } : undefined}>
              <span style={{ fontSize: 22 }}>{b.icon}</span>
              <div className="t">
                <b>{b.title}</b>
                <span className="small">{b.sub}</span>
              </div>
              <span className="dots" aria-label={`${idx + 1} of ${banners.length}`}>{banners.map((x, i) => <i key={x.key} className={i === idx ? 'on' : ''} />)}</span>
              {b.key === 'notice' && <button className="banner-x" aria-label="Dismiss message" onClick={dismissRemoteMessage}>✕</button>}
            </div>
          );
        })()
      ) : banners.filter((b) => b.key !== 'boosts').map((b) => (
        <div className={`banner ${b.cls}`} role={b.key === 'notice' ? 'status' : b.key === 'streak' ? 'button' : undefined} tabIndex={b.key === 'streak' ? 0 : undefined} key={b.key} style={b.key === 'season' ? { borderColor: 'var(--gold)' } : b.key === 'streak' ? { cursor: 'pointer' } : undefined} onClick={b.key === 'streak' ? () => requestTab('hunt') : undefined} onKeyDown={b.key === 'streak' ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); requestTab('hunt'); } } : undefined}>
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
