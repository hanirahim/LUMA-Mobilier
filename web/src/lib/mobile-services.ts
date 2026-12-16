import crypto from "crypto";
import { put } from "@vercel/blob";
import type { Order, OrderStatus } from "./types";

/**
 * Services used by the mobile app that depend on outside accounts.
 * Each one stays switched off until its key is set on Vercel:
 * - BLOB_READ_WRITE_TOKEN: photos in customer reviews (Vercel Blob store connected to the project)
 * - STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET: online payment with Stripe Checkout
 * Push notifications go through Expo's push service and need no key here.
 */
export function features() {
  return {
    reviewPhotos: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    onlinePayment: Boolean(process.env.STRIPE_SECRET_KEY),
  };
}

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 1_500_000;

/** Stores up to 3 JPEG/PNG/WebP data URLs from the app and returns their public URLs. */
export async function uploadReviewPhotos(photos: unknown, reviewKey: string): Promise<string[]> {
  if (!Array.isArray(photos) || photos.length === 0) return [];
  if (!features().reviewPhotos) throw new Error("L'ajout de photos n'est pas encore ouvert.");
  if (photos.length > MAX_PHOTOS) throw new Error(`${MAX_PHOTOS} photos au maximum.`);
  const urls: string[] = [];
  for (const [index, photo] of photos.entries()) {
    const match = typeof photo === "string" ? /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(photo) : null;
    if (!match) throw new Error("Une photo n'a pas pu être lue.");
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > MAX_PHOTO_BYTES) throw new Error("Une photo est trop lourde (1,5 Mo au maximum).");
    const extension = match[1] === "jpeg" ? "jpg" : match[1];
    const blob = await put(`avis/${reviewKey}-${index + 1}.${extension}`, bytes, {
      access: "public",
      contentType: `image/${match[1]}`,
      addRandomSuffix: true,
    });
    urls.push(blob.url);
  }
  return urls;
}

/** Only photo URLs that come from our own Blob store are kept. */
export function isReviewPhotoUrl(value: unknown): value is string {
  return typeof value === "string" && /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/avis\//.test(value);
}

/** Creates a Stripe Checkout page for an order and returns its address. */
export async function createCheckout(order: Order, origin: string) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Le paiement en ligne n'est pas encore ouvert.");
  if (order.payment?.status === "payee") throw new Error("Cette commande est déjà réglée.");
  if (order.status === "annulee") throw new Error("Cette commande est annulée.");
  const form = new URLSearchParams({
    mode: "payment",
    customer_email: order.email,
    client_reference_id: order.id,
    "metadata[orderId]": order.id,
    "payment_intent_data[metadata][orderId]": order.id,
    success_url: `${origin}/compte?paiement=ok&commande=${encodeURIComponent(order.id)}`,
    cancel_url: `${origin}/compte?paiement=annule&commande=${encodeURIComponent(order.id)}`,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(Math.round(order.total * 100)),
    "line_items[0][price_data][product_data][name]": `Commande LUMA ${order.id}`,
    "line_items[0][price_data][product_data][description]": order.items
      .map((item) => `${item.name} × ${item.quantity}`)
      .join(", ")
      .slice(0, 400),
  });
  // Card, Apple Pay / Google Pay and payment in 3 or 4 instalments (Klarna, Alma…)
  // are the methods switched on in the Stripe dashboard: none is forced here.
  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const data = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
  if (!response.ok || !data.url || !data.id) {
    throw new Error(data.error?.message ?? "Stripe n'a pas pu ouvrir le paiement.");
  }
  return { id: data.id, url: data.url };
}

/** Checks the Stripe-Signature header (HMAC SHA-256, 5 minutes tolerance) and returns the event. */
export function readStripeEvent(payload: string, header: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) throw new Error("Signature Stripe absente.");
  const parts = Object.fromEntries(header.split(",").map((part) => part.split("=") as [string, string]));
  const signatures = header
    .split(",")
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3));
  const timestamp = Number(parts.t);
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > 300) throw new Error("Signature Stripe expirée.");
  const expected = crypto.createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const valid = signatures.some(
    (signature) =>
      signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)),
  );
  if (!valid) throw new Error("Signature Stripe invalide.");
  return JSON.parse(payload) as {
    type: string;
    data: { object: { id: string; payment_status?: string; metadata?: { orderId?: string } } };
  };
}

export function isExpoPushToken(value: unknown): value is string {
  return typeof value === "string" && /^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,}\]$/.test(value);
}

const pushText: Partial<Record<OrderStatus, string>> = {
  en_preparation: "Votre commande est en préparation chez notre fournisseur.",
  expediee: "Votre commande a quitté la Chine. Elle est en route vers la France.",
  en_livraison: "Votre commande est en cours de livraison.",
  livree: "Votre commande est livrée. Belle installation !",
  annulee: "Votre commande a été annulée. Nous vous recontactons.",
};

/** Tells the customer's phone that the order moved (Expo push service). Never blocks the atelier. */
export async function notifyOrderStatus(order: Order) {
  const body = pushText[order.status];
  if (!body || !isExpoPushToken(order.pushToken)) return;
  try {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        to: order.pushToken,
        title: `LUMA · commande ${order.id}`,
        body,
        sound: "default",
        data: { orderId: order.id },
      }),
    });
  } catch {
    // The status is saved anyway; the app also refreshes it when it opens.
  }
}

/** The order as the customer may see it (no push token). */
export function publicOrder(order: Order) {
  const copy = { ...order };
  delete copy.pushToken;
  delete copy.supplierCheck;
  delete copy.supplierOrders;
  return copy;
}
