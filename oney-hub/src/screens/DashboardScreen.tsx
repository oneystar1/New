import { useEffect, useState, type ReactNode } from 'react';
import { TopBar } from '../components/TopBar';
import { getPrinterStatus, getShopifySummary, type ShopifyOrder } from '../services/dashboard';

function Widget({ title, tag, children }: { title: string; tag: string; children: ReactNode }) {
  return (
    <section className="surface flex min-h-0 flex-1 flex-col rounded-[30px] p-10">
      <header className="flex items-center justify-between">
        <h2 className="text-[34px] font-medium tracking-tight">{title}</h2>
        <span className="rounded-full border border-amber/40 bg-amber/10 px-4 py-1.5 font-mono text-[13px] uppercase tracking-[0.2em] text-amber">
          {tag}
        </span>
      </header>
      {children}
    </section>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex-1 rounded-[22px] border border-line bg-ink/50 px-6 py-5">
      <div className="label !text-[13px]">{label}</div>
      <div className={`mt-2 text-[46px] font-light leading-none tracking-tight tabular-nums ${accent ? 'text-cyan' : ''}`}>
        {value}
      </div>
    </div>
  );
}

const ORDER_TONE: Record<ShopifyOrder['status'], string> = {
  Unfulfilled: 'border-amber/40 text-amber',
  Packed: 'border-cyan/40 text-cyan',
  Shipped: 'border-line text-fog',
};

function ShopifyWidget() {
  const shop = getShopifySummary();
  return (
    <Widget title="Shopify orders" tag="Sample data">
      <div className="mt-8 flex gap-4">
        <Stat label="Orders today" value={String(shop.ordersToday)} />
        <Stat label="To ship" value={String(shop.unfulfilled)} accent />
        <Stat label="Sales today" value={shop.salesToday} />
      </div>
      <div className="label mt-9 !text-[13px]">Recent orders</div>
      <ul className="mt-3 divide-y divide-line">
        {shop.recent.map((o) => (
          <li key={o.id} className="flex h-[72px] items-center gap-6 text-[23px]">
            <span className="w-24 font-mono text-[20px] text-fog">{o.id}</span>
            <span className="min-w-0 flex-1 truncate">{o.customer}</span>
            <span className="w-28 text-fog">{o.items}</span>
            <span className="w-28 text-right tabular-nums">{o.total}</span>
            <span className={`w-40 rounded-full border px-3 py-1.5 text-center font-mono text-[14px] uppercase tracking-[0.14em] ${ORDER_TONE[o.status]}`}>
              {o.status}
            </span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 132;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-[320px] w-[320px] shrink-0 place-items-center">
      <svg width="320" height="320" viewBox="0 0 320 320" className="-rotate-90">
        <circle cx="160" cy="160" r={r} fill="none" stroke="var(--color-line)" strokeWidth="10" />
        <circle
          cx="160"
          cy="160"
          r={r}
          fill="none"
          stroke="var(--color-cyan)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          style={{ filter: 'drop-shadow(0 0 10px rgb(56 232 255 / 0.6))', transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-[84px] font-extralight leading-none tracking-tight tabular-nums">
          {Math.round(value)}
          <span className="text-[40px] text-fog">%</span>
        </div>
        <div className="label mt-2 !text-[13px] text-cyan">Printing</div>
      </div>
    </div>
  );
}

function PrinterWidget() {
  const [printer, setPrinter] = useState(getPrinterStatus);
  useEffect(() => {
    const t = window.setInterval(() => setPrinter(getPrinterStatus()), 5000);
    return () => window.clearInterval(t);
  }, []);
  const hours = Math.floor(printer.minutesRemaining / 60);
  const mins = printer.minutesRemaining % 60;

  const rows: [string, string][] = [
    ['Layer', `${printer.layer} / ${printer.totalLayers}`],
    ['Time left', hours ? `${hours}h ${mins}m` : `${mins}m`],
    ['Nozzle', `${printer.nozzleTemp}°C`],
    ['Bed', `${printer.bedTemp}°C`],
  ];

  return (
    <Widget title="Bambu P1S" tag="Sample data">
      <div className="mt-8 flex flex-1 items-center gap-12">
        <ProgressRing value={printer.progress} />
        <div className="min-w-0 flex-1">
          <div className="label !text-[13px]">Current job</div>
          <div className="mt-2 truncate font-mono text-[24px] text-snow">{printer.jobName}</div>
          <div className="mt-1 text-[20px] text-fog">{printer.filament}</div>
          <dl className="mt-7 grid grid-cols-2 gap-4">
            {rows.map(([k, v]) => (
              <div key={k} className="rounded-[20px] border border-line bg-ink/50 px-5 py-4">
                <dt className="label !text-[13px]">{k}</dt>
                <dd className="mt-1 text-[30px] font-light tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Widget>
  );
}

export function DashboardScreen() {
  return (
    <div className="screen-in flex h-full flex-col">
      <TopBar title="Dashboard" />
      <main className="flex min-h-0 flex-1 gap-7 px-12 pb-9 pt-2">
        <ShopifyWidget />
        <PrinterWidget />
      </main>
    </div>
  );
}
