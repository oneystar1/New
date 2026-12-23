// Web purchases without an app store: each product maps to a hosted checkout
// link (Stripe Payment Links today). The tab opens the link with the device id
// as `client_reference_id`; the payment processor's webhook turns the paid
// session into a grant on the backend (server/index.mjs, /v1/webhooks/stripe),
// and the client claims it like any other cross-device purchase. Nothing is
// granted client-side, so a tampered tab cannot award itself anything.
import type { MonetizationProvider, PurchaseResult } from './provider';

export type CheckoutLinks = Record<string, string>;

/** `VITE_WEB_CHECKOUT_LINKS` is a JSON object of product id to https link. Anything malformed is dropped, never thrown. */
export function parseCheckoutLinks(raw: string | undefined): CheckoutLinks {
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw) as unknown;
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    const out: CheckoutLinks = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (/^ss_[a-z0-9_]+$/.test(k) && typeof v === 'string' && v.startsWith('https://')) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

/** The link with the device id attached as `client_reference_id` (processors allow letters, digits, dash and underscore). */
export function checkoutUrl(link: string, deviceId: string): string {
  const u = new URL(link);
  u.searchParams.set('client_reference_id', deviceId.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 200));
  return u.toString();
}

export interface WebCheckoutOptions {
  links: CheckoutLinks;
  deviceId: () => Promise<string>;
  open: (url: string) => void;
}

/** Products with a checkout link open it and resolve `pending`; everything else falls through to the base provider. */
export function withWebCheckout(base: MonetizationProvider, opts: WebCheckoutOptions): MonetizationProvider {
  return {
    ...base,
    iap: {
      ...base.iap,
      async purchase(productId: string): Promise<PurchaseResult> {
        const link = opts.links[productId];
        if (!link) return base.iap.purchase(productId);
        const id = await opts.deviceId();
        opts.open(checkoutUrl(link, id));
        base.analytics.track('iap_checkout_open', { productId });
        return { ok: false, productId, reason: 'pending' };
      },
    },
  };
}
