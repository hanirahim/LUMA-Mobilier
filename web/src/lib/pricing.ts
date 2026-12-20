import type { Product } from "./types";

export const SHIPPING_PURCHASE = 49;
export const FREE_SHIPPING_FROM = 800;
export const SHIPPING_RENTAL = 79;

export const COST_FEES_RATE = 0.1;
export const COST_MARGIN_RATE = 1;
export const COST_VAT_RATE = 0.2;
/** Lowest margin LUMA accepts once the price is brought down to the European price (choice of HR, 20/12/2026). */
export const MIN_MARGIN_RATE = 0.25;

export function retailFromCost(purchase: number, transport: number) {
  const landed = (purchase + transport) * (1 + COST_FEES_RATE);
  const withTax = landed * (1 + COST_MARGIN_RATE) * (1 + COST_VAT_RATE);
  return Math.round(withTax / 10) * 10;
}

/** Lowest selling price (VAT included) that still leaves MIN_MARGIN_RATE of margin, rounded up to 10 €. */
export function minimumRetail(purchase: number, transport: number) {
  const landed = (purchase + transport) * (1 + COST_FEES_RATE);
  return Math.ceil((landed * (1 + MIN_MARGIN_RATE) * (1 + COST_VAT_RATE)) / 10) * 10;
}

/** Highest LUMA price for a European reference price: never above it, rounded down to 10 €. */
export function europeCap(reference: number) {
  return Math.floor(reference / 10) * 10;
}

/** Selling price: the cost formula, brought down to the European price when one is known. */
export function sellingPrice(purchase: number, transport: number, europe?: number) {
  const retail = retailFromCost(purchase, transport);
  return europe && europe > 0 ? Math.min(retail, europeCap(europe)) : retail;
}

/** Margin left at a selling price (VAT included), as a share of the landed cost. */
export function marginAt(price: number, purchase: number, transport: number) {
  const landed = (purchase + transport) * (1 + COST_FEES_RATE);
  return landed > 0 ? price / (1 + COST_VAT_RATE) / landed - 1 : 0;
}

export function costBreakdown(purchase: number, transport: number) {
  const fees = Math.round((purchase + transport) * COST_FEES_RATE * 100) / 100;
  const landed = Math.round((purchase + transport + fees) * 100) / 100;
  const margin = Math.round(landed * COST_MARGIN_RATE * 100) / 100;
  return { fees, landed, margin, price: retailFromCost(purchase, transport) };
}

export function rentalDayCount(start: string, end: string) {
  const from = new Date(`${start}T00:00:00`);
  const to = new Date(`${end}T00:00:00`);
  const diff = Math.round((to.getTime() - from.getTime()) / 86400000);
  if (Number.isNaN(diff) || diff < 0) return 0;
  return diff + 1;
}

export function shippingFor(subtotal: number, method: "atelier" | "express" = "atelier") {
  if (subtotal <= 0) return 0;
  if (method === "express") return subtotal >= FREE_SHIPPING_FROM ? 40 : 89;
  return purchaseShipping(subtotal);
}

/**
 * Price of a piece. The supplier sells each piece at one price whatever the colour, so there is no
 * surcharge any more: the old « Matière » and « Finition » options did not exist on the listings.
 * The extra arguments are kept so that older cart lines still read.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function configuredPrice(base: number, ...legacy: unknown[]) {
  return base;
}

export function purchaseShipping(subtotal: number) {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_FROM) return 0;
  return SHIPPING_PURCHASE;
}

export function discountAmount(subtotal: number, percent: number) {
  if (percent <= 0 || subtotal <= 0) return 0;
  return Math.round(subtotal * (percent / 100));
}

export function maxPurchaseQty(product: Product) {
  if (product.availability === "indisponible") return 0;
  if (product.availability === "sur_commande") return 12;
  return Math.min(12, product.stock);
}

export function canRent(product: Product) {
  return product.availability === "en_stock" && product.stock > 0;
}
