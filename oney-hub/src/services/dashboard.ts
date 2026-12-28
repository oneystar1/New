/**
 * Dashboard data. These return SAMPLE data so the widgets have something to
 * render. Replace the bodies with real sources later, for example:
 *   getShopifySummary -> Shopify Admin API (orders, fulfilment status)
 *   getPrinterStatus  -> Bambu P1S LAN-mode MQTT (port 8883, `device/<serial>/report`)
 * Both are best fetched from the Electron main process and passed over IPC.
 */
export interface ShopifyOrder {
  id: string;
  customer: string;
  items: string;
  total: string;
  status: 'Unfulfilled' | 'Packed' | 'Shipped';
}

export interface ShopifySummary {
  ordersToday: number;
  unfulfilled: number;
  salesToday: string;
  recent: ShopifyOrder[];
}

export interface PrinterStatus {
  state: 'Printing' | 'Idle' | 'Paused' | 'Finished';
  jobName: string;
  progress: number; // 0-100
  layer: number;
  totalLayers: number;
  minutesRemaining: number;
  nozzleTemp: number;
  bedTemp: number;
  filament: string;
}

export function getShopifySummary(): ShopifySummary {
  return {
    ordersToday: 7,
    unfulfilled: 3,
    salesToday: '$412.86',
    recent: [
      { id: '#1048', customer: 'M. Alvarez', items: '2 items', total: '$84.98', status: 'Unfulfilled' },
      { id: '#1047', customer: 'J. Okafor', items: '1 item', total: '$39.99', status: 'Unfulfilled' },
      { id: '#1046', customer: 'S. Lindqvist', items: '4 items', total: '$126.96', status: 'Unfulfilled' },
      { id: '#1045', customer: 'R. Patel', items: '1 item', total: '$24.99', status: 'Packed' },
      { id: '#1044', customer: 'T. Nguyen', items: '3 items', total: '$71.97', status: 'Shipped' },
    ],
  };
}

const TOTAL_LAYERS = 240;
const TOTAL_MINUTES = 190;
const startedAt = Date.now();

/** A sample job that creeps forward so the widget feels alive. */
export function getPrinterStatus(): PrinterStatus {
  const elapsedMin = (Date.now() - startedAt) / 60_000;
  const progress = Math.min(99, 62 + elapsedMin * 0.5);
  return {
    state: 'Printing',
    jobName: 'card_display_stand_v3.3mf',
    progress,
    layer: Math.round((progress / 100) * TOTAL_LAYERS),
    totalLayers: TOTAL_LAYERS,
    minutesRemaining: Math.max(1, Math.round(TOTAL_MINUTES * (1 - progress / 100))),
    nozzleTemp: 220,
    bedTemp: 55,
    filament: 'PLA Matte · Charcoal',
  };
}
