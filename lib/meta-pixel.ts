/**
 * Meta (Facebook) Pixel helpers.
 *
 * The base pixel is loaded in app/layout.tsx, and only on the live domain, so
 * preview deployments (*.vercel.app) and localhost don't pollute ad data.
 * Every helper here is a no-op when the pixel isn't loaded.
 */

export const META_PIXEL_ID = "2368440723903731";
export const META_CURRENCY = "USD";

type Fbq = (...args: unknown[]) => void;

function fbq(): Fbq | null {
  if (typeof window === "undefined") return null;
  const f = (window as unknown as { fbq?: Fbq }).fbq;
  return typeof f === "function" ? f : null;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function trackMetaPageView(): void {
  fbq()?.("track", "PageView");
}

export interface MetaLineItem {
  id: string;
  quantity: number;
  item_price: number;
}

export function trackMetaAddToCart(input: {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}): void {
  fbq()?.("track", "AddToCart", {
    content_ids: [input.productId],
    content_name: input.name,
    content_type: "product",
    contents: [{ id: input.productId, quantity: input.quantity, item_price: round2(input.price) }],
    value: round2(input.price * input.quantity),
    currency: META_CURRENCY,
  });
}

export function trackMetaPurchase(input: {
  orderId: string;
  value: number;
  contents: MetaLineItem[];
}): void {
  fbq()?.(
    "track",
    "Purchase",
    {
      content_ids: [...new Set(input.contents.map((c) => c.id))],
      content_type: "product",
      contents: input.contents.map((c) => ({ ...c, item_price: round2(c.item_price) })),
      num_items: input.contents.reduce((n, c) => n + c.quantity, 0),
      value: round2(input.value),
      currency: META_CURRENCY,
    },
    // Same order => same event ID, so Meta dedupes repeats (and a future
    // Conversions API event for this order).
    { eventID: `order-${input.orderId}` }
  );
}
