import { ORDERS_CLOSED_MESSAGE, ORDERS_OPEN } from "@/lib/shop-status";
import { NextRequest, NextResponse } from "next/server";
import { accountFor, deriveClients, placePurchase, placeQuote, placeReview, saveContact, saveProduct, savePromotion, setOrderPayment, setOrderStatus, trackOrder } from "@/lib/commerce";
import { createCheckout, features, notifyOrderStatus, publicOrder, readStripeEvent, uploadReviewPhotos } from "@/lib/mobile-services";
import { accessTokenOf, alibabaAuthorizeUrl, alibabaStatus, createAlibabaTokens, getAlibabaProduct, needsRefresh, searchAlibabaProducts, refreshAlibabaTokens } from "@/lib/alibaba";
import crypto from "crypto";
import { importAlibabaProduct } from "@/lib/alibaba-page";
import { allowAtelierUpload, forget, isModelUrl, isVideo360Url, model3dFeatures } from "@/lib/model3d";
import { clearCatalog, publicCatalog, readDb, updateDb } from "@/lib/db";
import {
  autoOrderingEnabled,
  blockingMessage,
  buildSupplierOrders,
  checkSupplierAvailability,
  cleanWarehouse,
  passSupplierOrderWithApi,
  publicCheck,
  refreshSupplierOrders,
  syncCustomerStatus,
  updateSupplierOrder,
  withdrawGoneProducts,
} from "@/lib/supplier";
import { createSeed } from "@/lib/seed";
import { seedComparisons } from "@/lib/comparisons-seed";
import { checkMarket, type MarketCheck } from "@/lib/market-check";
import { MIN_MARGIN_RATE, marginAt, retailFromCost, sellingPrice } from "@/lib/pricing";
import type { CategoryId, Database, Order, OrderStatus, PriceComparison, Product, ProposalItem, ProposalList, QuoteStatus, RentalStatus, ReservationStatus, ReviewStatus } from "@/lib/types";

// En production, l'atelier reste fermé tant que LUMA_ADMIN_KEY n'est pas défini :
// le mot de passe de démonstration ne sert qu'en développement.
const ADMIN_KEY = process.env.LUMA_ADMIN_KEY || (process.env.NODE_ENV === "production" ? "" : "luma-atelier");

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, x-luma-admin",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
};

function proposalText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function proposalNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 100) / 100 : 0;
}

/** The selling price a piece will get (the automatic formula when the Alibaba costs are known) and what to search for. */
function marketInput(input: Record<string, unknown>) {
  const source = (input.source ?? {}) as Record<string, unknown>;
  const purchase = Number(input.purchase ?? source.purchase);
  const transport = Number(input.transport ?? source.transport);
  const hasCost = Number.isFinite(purchase) && purchase > 0 && Number.isFinite(transport) && transport >= 0;
  const price = hasCost ? retailFromCost(purchase, transport) : Number(input.price) || 0;
  const dimensions = (input.dimensions ?? {}) as Record<string, unknown>;
  return {
    name: String(input.name ?? "").slice(0, 120),
    category: String(input.category ?? ""),
    price,
    ...(hasCost ? { cost: { purchase, transport } } : {}),
    materials: Array.isArray(input.materials) ? input.materials.map(String).slice(0, 10) : [],
    dimensions: { largeur: Number(dimensions.largeur) || 0, profondeur: Number(dimensions.profondeur) || 0 },
  };
}

/**
 * Brings every catalogue piece down to the European price (HR, 20/12/2026): looks up the European
 * reference of each piece bought on Alibaba, saves it on the piece and recomputes the price.
 * Nothing is removed; pieces left with less than the minimum margin are listed.
 */
async function repriceCatalog() {
  const db = await readDb();
  const pieces = db.products.filter((product) => product.source?.purchase != null && product.source.transport != null);
  const checks = new Map<string, MarketCheck>();
  for (let index = 0; index < pieces.length; index += 4) {
    await Promise.all(
      pieces.slice(index, index + 4).map(async (product) => {
        const check = await checkMarket(marketInput(product as unknown as Record<string, unknown>)).catch(() => null);
        if (check?.reference) checks.set(product.id, check);
      }),
    );
  }
  return updateDb((current) => {
    const report: { id: string; name: string; before: number; after: number; europe?: number; margin: number; lowMargin: boolean }[] = [];
    for (const product of current.products) {
      const source = product.source;
      if (!source || source.purchase == null || source.transport == null) continue;
      const check = checks.get(product.id);
      if (check?.reference) {
        source.europe = check.reference;
        saveComparisons(current, { items: [{ productId: product.id, offers: check.offers, checkedAt: check.checkedAt }] });
      }
      const before = product.price;
      product.price = sellingPrice(source.purchase, source.transport, source.europe);
      const margin = marginAt(product.price, source.purchase, source.transport);
      report.push({
        id: product.id,
        name: product.name,
        before,
        after: product.price,
        ...(source.europe ? { europe: source.europe } : {}),
        margin: Math.round(margin * 100) / 100,
        lowMargin: margin < MIN_MARGIN_RATE - 0.005,
      });
    }
    return { checked: pieces.length, found: checks.size, pieces: report };
  });
}

function marketRefusal(check: MarketCheck) {
  const reference = Math.round(check.reference ?? 0);
  if (check.minimum != null) {
    return `Pièce refusée : au prix européen (${reference} €), il resterait ${Math.round((check.margin ?? 0) * 100)} % de marge. Il faut au moins ${MIN_MARGIN_RATE * 100} % (prix minimum ${check.minimum} €).`;
  }
  return `Pièce refusée : ${check.price} € est au-dessus du prix des pièces proches en Europe (${reference} €). Maximum autorisé : ${check.ceiling} €.`;
}

/** Saves French shops' prices for catalogue pieces (Atelier > Comparaison). Replaces the entries of the pieces sent; an empty offers list removes one. */
function saveComparisons(db: Database, input: Record<string, unknown>): PriceComparison[] {
  const rawItems = Array.isArray(input.items) ? (input.items as Record<string, unknown>[]) : [];
  const now = new Date().toISOString();
  const incoming = rawItems.slice(0, 300).map((item) => {
    const offers = (Array.isArray(item.offers) ? (item.offers as Record<string, unknown>[]) : [])
      .slice(0, 30)
      .map((offer) => ({
        site: proposalText(offer.site, 60),
        name: proposalText(offer.name, 160),
        url: proposalText(offer.url, 400),
        price: proposalNumber(offer.price),
        ...(proposalText(offer.image, 400) ? { image: proposalText(offer.image, 400) } : {}),
        ...(offer.similar === true ? { similar: true } : {}),
      }))
      .filter((offer) => offer.site && offer.url.startsWith("https://") && offer.price > 0);
    return {
      productId: proposalText(item.productId, 40),
      offers,
      checkedAt: proposalText(item.checkedAt, 40) || now,
      ...(proposalText(item.note, 240) ? { note: proposalText(item.note, 240) } : {}),
    } satisfies PriceComparison;
  });
  const ids = new Set(incoming.map((item) => item.productId));
  const kept = input.replace === true ? [] : (db.settings?.comparisons ?? seedComparisons).filter((item) => !ids.has(item.productId));
  const comparisons = [...kept, ...incoming.filter((item) => item.productId && item.offers.length > 0)];
  db.settings = { ...(db.settings ?? {}), comparisons };
  return comparisons;
}

/** Creates or replaces a list of proposed pieces (Atelier > Propositions). */
function saveProposalList(db: Database, input: Record<string, unknown>): ProposalList {
  const rawItems = Array.isArray(input.items) ? input.items.slice(0, 400) : [];
  const items: ProposalItem[] = rawItems
    .map((raw) => {
      const item = (raw ?? {}) as Record<string, unknown>;
      const price = (item.priceUsd ?? {}) as Record<string, unknown>;
      const images = (Array.isArray(item.images) ? item.images : [])
        .map((image) => proposalText(image, 400))
        .filter((image) => image.startsWith("https://"))
        .slice(0, 8);
      const colors = (Array.isArray(item.colors) ? item.colors : []).map((color) => proposalText(color, 40)).filter(Boolean).slice(0, 20);
      const url = proposalText(item.url, 400);
      return {
        productId: proposalText(item.productId, 24),
        category: proposalText(item.category, 40),
        name: proposalText(item.name, 80),
        title: proposalText(item.title, 240),
        url: url.startsWith("https://") ? url : "",
        images,
        ...(proposalText(item.supplier, 120) ? { supplier: proposalText(item.supplier, 120) } : {}),
        priceUsd: { min: proposalNumber(price.min), max: proposalNumber(price.max) },
        purchase: proposalNumber(item.purchase),
        transport: proposalNumber(item.transport),
        moq: Math.max(1, Math.round(Number(item.moq) || 1)),
        ...(colors.length ? { colors } : {}),
        ...(proposalText(item.size, 120) ? { size: proposalText(item.size, 120) } : {}),
        ...(proposalText(item.note, 240) ? { note: proposalText(item.note, 240) } : {}),
      };
    })
    .filter((item) => item.productId && item.name && item.url && item.images.length);
  const title = proposalText(input.title, 120);
  if (!title) throw new Error("Donnez un titre à la liste.");
  const id = proposalText(input.id, 60) || `sel-${Date.now().toString(36)}`;
  const existing = db.settings?.proposals ?? [];
  const previous = existing.find((list) => list.id === id);
  const list: ProposalList = {
    id,
    title,
    createdAt: previous?.createdAt ?? new Date().toISOString(),
    ...(proposalText(input.criteria, 400) ? { criteria: proposalText(input.criteria, 400) } : {}),
    items,
  };
  db.settings = { ...(db.settings ?? {}), proposals: [list, ...existing.filter((item) => item.id !== id)].slice(0, 20) };
  return list;
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers });
}

// Connexion atelier durable : un cookie httpOnly valable 30 jours, pour tous les onglets du navigateur.
const ADMIN_COOKIE = "luma-atelier";
const ADMIN_COOKIE_DAYS = 30;

function adminSessionToken() {
  return crypto.createHmac("sha256", ADMIN_KEY).update("luma-atelier-session").digest("hex");
}

function sameSecret(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function isAdmin(request: NextRequest) {
  if (ADMIN_KEY === "") return false;
  const header = request.headers.get("x-luma-admin");
  if (header && sameSecret(header, ADMIN_KEY)) return true;
  const cookie = request.cookies.get(ADMIN_COOKIE)?.value;
  return Boolean(cookie && sameSecret(cookie, adminSessionToken()));
}

function withAdminCookie(response: NextResponse, signedIn: boolean) {
  response.cookies.set(ADMIN_COOKIE, signedIn ? adminSessionToken() : "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: signedIn ? ADMIN_COOKIE_DAYS * 24 * 60 * 60 : 0,
  });
  return response;
}

async function body(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

function guardAdmin(request: NextRequest) {
  if (!isAdmin(request)) {
    throw new Error("Accès atelier requis.");
  }
}

const orderStatuses: OrderStatus[] = ["confirmee", "en_preparation", "expediee", "en_livraison", "livree", "annulee"];
const rentalStatuses: RentalStatus[] = ["confirmee", "en_cours", "terminee", "annulee"];
const reservationStatuses: ReservationStatus[] = ["demandee", "confirmee", "annulee"];
const quoteStatuses: QuoteStatus[] = ["nouveau", "en_cours", "envoye", "accepte", "refuse"];
const reviewStatuses: ReviewStatus[] = ["publie", "en_attente", "masque"];

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers });
}

export async function GET(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  const key = path.join("/");
  try {
    if (key === "catalog") return json({ ...publicCatalog(await readDb()), features: features() });
    if (path[0] === "orders" && path.length === 2) {
      const email = request.nextUrl.searchParams.get("email") ?? "";
      return json(publicOrder(trackOrder(await readDb(), path[1], email)));
    }
    if (key === "account") {
      const email = request.nextUrl.searchParams.get("email") ?? "";
      if (!email.includes("@")) return json({ orders: [], rentals: [], reservations: [], quotes: [] });
      const account = accountFor(await readDb(), email);
      return json({ ...account, orders: account.orders.map(publicOrder) });
    }
    if (key === "admin") {
      guardAdmin(request);
      const db = await readDb();
      // Alibaba tokens stay on the server.
      const settings = db.settings ? { ...db.settings } : undefined;
      if (settings) {
        delete settings.alibaba;
        delete settings.alibabaState;
        delete settings.proposals;
        delete settings.comparisons;
      }
      return json({ ...db, settings, clients: deriveClients(db) });
    }
    if (key === "admin/proposals") {
      guardAdmin(request);
      const db = await readDb();
      return json(db.settings?.proposals ?? []);
    }
    if (key === "admin/comparisons") {
      guardAdmin(request);
      const db = await readDb();
      return json(db.settings?.comparisons ?? seedComparisons);
    }
    if (key === "admin/model3d") {
      guardAdmin(request);
      return json(model3dFeatures());
    }
    if (key === "alibaba/callback") return alibabaCallback(request);
    if (key === "admin/alibaba") {
      guardAdmin(request);
      const db = await readAtelierDb();
      return json({ ...alibabaStatus(db), autoOrder: autoOrderingEnabled(db) });
    }
    return json({ error: "Introuvable." }, 404);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  const key = path.join("/");
  if (key === "stripe/webhook") return stripeWebhook(request);
  const input = await body(request);
  try {
    if (path[0] === "orders" && path.length === 3 && path[2] === "checkout" && !ORDERS_OPEN) {
      return json({ error: ORDERS_CLOSED_MESSAGE }, 503);
    }
    if (path[0] === "orders" && path.length === 3 && path[2] === "checkout") {
      const db = await readDb();
      const order = trackOrder(db, path[1], String(input.email ?? ""));
      const session = await createCheckout(order, request.nextUrl.origin);
      await updateDb((current) => {
        const target = current.orders.find((entry) => entry.id === order.id);
        if (target && target.payment?.status !== "payee") target.payment = { status: "en_attente", sessionId: session.id };
      });
      return json({ url: session.url }, 201);
    }
    if (key === "admin/upload") {
      // Token requests come from the atelier; Vercel's own completion calls carry no admin cookie.
      if (input?.type === "blob.generate-client-token") guardAdmin(request);
      return json(await allowAtelierUpload(input, request));
    }
    if (path[0] === "admin" && path[1] === "products" && path.length === 4 && (path[3] === "model3d" || path[3] === "video")) {
      guardAdmin(request);
      const removed: (string | undefined)[] = [];
      const product = await updateDb((db) => {
        const target = db.products.find((item) => item.id === path[2]);
        if (!target) throw new Error("Pièce introuvable.");
        if (path[3] === "model3d") {
          if (!isModelUrl(input.glb)) throw new Error("Le modèle doit être un fichier .glb envoyé par l'atelier.");
          removed.push(target.model3d?.glb, target.model3d?.usdz, target.video360?.url);
          target.model3d = { glb: input.glb };
          // The old video showed the old model.
          delete target.video360;
        } else {
          if (!target.model3d?.glb) throw new Error("Cette pièce n'a pas encore de modèle 3D.");
          if (!isVideo360Url(input.url)) throw new Error("La vidéo doit être un fichier .mp4 envoyé par l'atelier.");
          removed.push(target.video360?.url);
          target.video360 = { url: input.url, createdAt: new Date().toISOString() };
        }
        return target;
      });
      await forget(...removed.filter((url) => url !== input.glb && url !== input.url));
      return json(product, 201);
    }
    if (key === "admin/login") {
      const ok = ADMIN_KEY !== "" && typeof input.password === "string" && sameSecret(input.password, ADMIN_KEY);
      return ok ? withAdminCookie(json({ ok }), true) : json({ ok });
    }
    if (key === "admin/proposals") {
      guardAdmin(request);
      const list = await updateDb((db) => saveProposalList(db, input));
      return json(list, 201);
    }
    if (key === "admin/comparisons") {
      guardAdmin(request);
      return json(await updateDb((db) => saveComparisons(db, input)), 201);
    }
    if (key === "admin/logout") {
      return withAdminCookie(json({ ok: true }), false);
    }
    if (key === "admin/alibaba/import") {
      guardAdmin(request);
      const html = typeof input.html === "string" ? input.html : undefined;
      return json(await importAlibabaProduct(String(input.url ?? ""), html));
    }
    if (key === "admin/alibaba") {
      guardAdmin(request);
      const product = await getAlibabaProduct(String(input.productId ?? ""), accessTokenOf(await readAtelierDb()));
      return json(product);
    }
    if (key === "admin/alibaba/search") {
      guardAdmin(request);
      const found = await searchAlibabaProducts(
        {
          keyword: String(input.keyword ?? ""),
          page: Number(input.page ?? 1),
          size: Number(input.size ?? 20),
          ...(typeof input.shipToCountry === "string" ? { shipToCountry: input.shipToCountry } : {}),
          ...(typeof input.currency === "string" ? { currency: input.currency } : {}),
          ...(typeof input.language === "string" ? { language: input.language } : {}),
        },
        accessTokenOf(await readAtelierDb()),
      );
      return json(found);
    }
    if (key === "orders/verify") {
      // The cart is checked on Alibaba before the customer pays: listing, colour, stock.
      const check = await checkSupplierAvailability(await readAtelierDb(), Array.isArray(input.items) ? input.items : []);
      if (check.lines.some((line) => line.issues.some((issue) => issue.code === "gone"))) await updateDb((db) => withdrawGoneProducts(db, check));
      return json(publicCheck(check));
    }
    if (key === "orders") {
      if (!ORDERS_OPEN) return json({ error: ORDERS_CLOSED_MESSAGE }, 503);
      const forbidden = ["cardNumber", "number", "pan", "cvc", "cvv", "expiry", "card"];
      if (forbidden.some((field) => field in input)) {
        return json({ error: "LUMA n'accepte pas le numéro complet de la carte." }, 400);
      }
      // Every order is checked again on Alibaba at the moment it is placed (the site and the app).
      const check = await checkSupplierAvailability(await readAtelierDb(), Array.isArray(input.items) ? input.items : []);
      if (!check.ok) {
        await updateDb((db) => withdrawGoneProducts(db, check));
        return json({ error: blockingMessage(check), check: publicCheck(check) }, 409);
      }
      const order = await updateDb((db) => {
        const placed = placePurchase(db, input);
        placed.supplierCheck = check;
        placed.supplierOrders = buildSupplierOrders(check);
        return placed;
      });
      return json(publicOrder(order), 201);
    }
    if (key === "admin/alibaba/connect") {
      guardAdmin(request);
      // The redirect address must be the one declared in the app on openapi.alibaba.com.
      const state = crypto.randomBytes(16).toString("hex");
      await updateDb((db) => {
        db.settings = { ...(db.settings ?? {}), alibabaState: state };
      });
      return json({ url: alibabaAuthorizeUrl(`${request.nextUrl.origin}/api/alibaba/callback`, state) });
    }
    if (key === "admin/alibaba/disconnect") {
      guardAdmin(request);
      await updateDb((db) => {
        if (db.settings) delete db.settings.alibaba;
      });
      return json({ ok: true });
    }
    if (key === "admin/settings") {
      guardAdmin(request);
      const settings = await updateDb((db) => {
        db.settings = { ...(db.settings ?? {}), ...(input.warehouse ? { warehouse: cleanWarehouse(input.warehouse) } : {}) };
        return db.settings;
      });
      return json(settings);
    }
    if (path[0] === "admin" && path[1] === "orders" && path.length === 4 && path[3] === "supplier-check") {
      guardAdmin(request);
      const db = await readDb();
      const current = db.orders.find((entry) => entry.id === path[2]);
      if (!current) return json({ error: "Introuvable." }, 404);
      const check = await checkSupplierAvailability(db, current.items);
      const order = await updateDb((next) => {
        const target = next.orders.find((entry) => entry.id === path[2]);
        if (!target) throw new Error("Introuvable.");
        refreshSupplierOrders(target, check);
        withdrawGoneProducts(next, check);
        return target;
      });
      return json(order);
    }
    if (path[0] === "admin" && path[1] === "orders" && path.length === 4 && path[3] === "supplier-order") {
      guardAdmin(request);
      return json(await passSupplierOrders(path[2], typeof input.supplierOrderId === "string" ? input.supplierOrderId : undefined));
    }
    if (key === "rentals" || key === "reservations") {
      return json({ error: "LUMA vend uniquement du mobilier neuf." }, 400);
    }
    if (key === "newsletter") {
      const email = String(input.email ?? "").trim().toLowerCase();
      if (!email.includes("@")) return json({ error: "Indiquez un e-mail." }, 400);
      await updateDb((db) => {
        db.newsletter ??= [];
        if (!db.newsletter.includes(email)) db.newsletter.push(email);
        return db.newsletter.length;
      });
      return json({ ok: true }, 201);
    }
    if (key === "quotes") {
      const quote = await updateDb((db) => placeQuote(db, input));
      return json(quote, 201);
    }
    if (key === "contact") {
      const message = await updateDb((db) => saveContact(db, input));
      return json(message, 201);
    }
    if (key === "reviews") {
      const photos = await uploadReviewPhotos(input.photos, String(input.productId ?? "avis").slice(0, 60));
      const review = await updateDb((db) => placeReview(db, { ...input, photos }));
      return json(review, 201);
    }
    if (key === "admin/products/clear") {
      guardAdmin(request);
      if (input.confirm !== "VIDER") return json({ error: "Tapez VIDER pour confirmer." }, 400);
      return json(await clearCatalog());
    }
    if (key === "admin/market-check") {
      guardAdmin(request);
      return json(await checkMarket(marketInput(input)));
    }
    if (key === "admin/products/reprice") {
      guardAdmin(request);
      return json(await repriceCatalog());
    }
    if (key === "admin/products") {
      guardAdmin(request);
      // A new piece is sold at most at the European price, and only if the minimum margin is kept.
      const check = await checkMarket(marketInput(input));
      if (check.ok === false) return json({ error: marketRefusal(check), check }, 409);
      const source = (input.source ?? undefined) as Product["source"];
      const withEurope = check.reference && source ? { ...input, source: { ...source, europe: check.reference } } : input;
      const product = await updateDb((db) => {
        const saved = saveProduct(db, withEurope as Product);
        if (check.offers.length) saveComparisons(db, { items: [{ productId: saved.id, offers: check.offers, checkedAt: check.checkedAt }] });
        return saved;
      });
      return json(product, 201);
    }
    if (key === "admin/promotions") {
      guardAdmin(request);
      const promotion = await updateDb((db) => savePromotion(db, input));
      return json(promotion, 201);
    }
    if (key === "admin/reset") {
      guardAdmin(request);
      const fresh = createSeed();
      const db = await updateDb((current) => {
        current.products = fresh.products;
        current.categories = fresh.categories;
        current.reviews = fresh.reviews;
        current.promotions = fresh.promotions;
        current.orders = fresh.orders;
        current.rentals = fresh.rentals;
        current.reservations = fresh.reservations;
        current.quotes = fresh.quotes;
        return current;
      });
      return json(db);
    }
    return json({ error: "Introuvable." }, 404);
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  const input = await body(request);
  try {
    guardAdmin(request);
    if (path[0] !== "admin" || path.length < 3) return json({ error: "Introuvable." }, 404);
    const [, resource, id] = path;
    let moved = false;
    let paid = false;
    const updated = await updateDb((db) => {
      if (resource === "products") {
        const current = db.products.find((product) => product.id === id);
        if (!current) throw new Error("Pièce introuvable.");
        return saveProduct(db, { ...current, ...input, id } as Product, id);
      }
      if (resource === "categories") {
        const category = db.categories.find((item) => item.id === (id as CategoryId));
        if (!category) throw new Error("Catégorie introuvable.");
        if (typeof input.tagline === "string") category.tagline = input.tagline.slice(0, 140);
        if (typeof input.description === "string") category.description = input.description.slice(0, 400);
        if (typeof input.image === "string" && input.image.startsWith("http")) category.image = input.image.slice(0, 400);
        return category;
      }
      if (resource === "orders") {
        const order = db.orders.find((entry) => entry.id === id);
        if (!order) throw new Error("Introuvable.");
        if (input.supplierOrder && typeof input.supplierOrder === "object") {
          if (updateSupplierOrder(order, input.supplierOrder)) moved = true;
        }
        if (input.paymentReceived === true && order.payment?.status !== "payee") {
          order.payment = { status: "payee", paidAt: new Date().toISOString(), ...(order.payment?.sessionId ? { sessionId: order.payment.sessionId } : {}) };
          paid = true;
        }
        if (input.status !== undefined || typeof input.tracking === "string") return setOrderStatus(db, id, input, orderStatuses);
        return order;
      }
      if (resource === "rentals") return setStatus(db.rentals, id, input.status, rentalStatuses);
      if (resource === "reservations") return setStatus(db.reservations, id, input.status, reservationStatuses);
      if (resource === "quotes") return setStatus(db.quotes, id, input.status, quoteStatuses);
      if (resource === "reviews") return setStatus(db.reviews, id, input.status, reviewStatuses);
      if (resource === "promotions") return savePromotion(db, input, id);
      throw new Error("Introuvable.");
    });
    if (path[1] === "orders" && (input.status || moved)) await notifyOrderStatus(updated as Order);
    // Once the customer has paid, the supplier orders are passed automatically when the Alibaba API is on.
    if (path[1] === "orders" && paid && autoOrderingEnabled(await readDb())) return json(await passSupplierOrders(id));
    return json(updated);
  } catch (error) {
    return fail(error);
  }
}

/** Stripe confirms the payment here (set the endpoint …/api/stripe/webhook in the Stripe dashboard). */
async function stripeWebhook(request: NextRequest) {
  try {
    const event = readStripeEvent(await request.text(), request.headers.get("stripe-signature"));
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      const paid =
        (event.type === "checkout.session.completed" && session.payment_status === "paid") ||
        event.type === "checkout.session.async_payment_succeeded";
      const failed = event.type === "checkout.session.async_payment_failed";
      if (paid || failed) await updateDb((db) => setOrderPayment(db, orderId, paid ? "payee" : "echouee", session.id));
      if (paid && autoOrderingEnabled(await readDb())) {
        try {
          await passSupplierOrders(orderId);
        } catch {
          // The atelier sees the supplier orders still « à commander » with the error noted on them.
        }
      }
    }
    return json({ received: true });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params;
  try {
    guardAdmin(request);
    if (path[0] !== "admin" || path.length < 3) return json({ error: "Introuvable." }, 404);
    const [, resource, id] = path;
    if (resource === "products" && path.length === 4 && (path[3] === "model3d" || path[3] === "video")) {
      const removed: (string | undefined)[] = [];
      const product = await updateDb((db) => {
        const target = db.products.find((item) => item.id === id);
        if (!target) throw new Error("Pièce introuvable.");
        removed.push(target.video360?.url);
        delete target.video360;
        if (path[3] === "model3d") {
          removed.push(target.model3d?.glb, target.model3d?.usdz);
          delete target.model3d;
        }
        return target;
      });
      await forget(...removed);
      return json(product);
    }
    await updateDb((db) => {
      if (resource === "products") {
        const before = db.products.length;
        db.products = db.products.filter((product) => product.id !== id);
        if (db.products.length === before) throw new Error("Pièce introuvable.");
        return;
      }
      if (resource === "reviews") {
        db.reviews = db.reviews.filter((review) => review.id !== id);
        return;
      }
      if (resource === "promotions") {
        db.promotions = db.promotions.filter((promotion) => promotion.id !== id);
        return;
      }
      throw new Error("Introuvable.");
    });
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}

/** Alibaba sends LUMA's account back here after « Autoriser »: the code becomes the account's tokens. */
async function alibabaCallback(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code") ?? "";
  const state = request.nextUrl.searchParams.get("state") ?? "";
  const back = (result: string) => NextResponse.redirect(new URL(`/admin?alibaba=${result}`, request.nextUrl.origin));
  try {
    const db = await readDb();
    if (!code || !state || state !== db.settings?.alibabaState) return back("refuse");
    const connection = await createAlibabaTokens(code);
    await updateDb((next) => {
      next.settings = { ...(next.settings ?? {}), alibaba: connection };
      delete next.settings.alibabaState;
    });
    return back("connecte");
  } catch {
    return back("erreur");
  }
}

/** The database, with LUMA's Alibaba access token renewed when it is about to end. */
async function readAtelierDb() {
  const db = await readDb();
  const connection = db.settings?.alibaba;
  if (!connection || !needsRefresh(connection)) return db;
  try {
    const renewed = await refreshAlibabaTokens(connection);
    await updateDb((next) => {
      next.settings = { ...(next.settings ?? {}), alibaba: renewed };
    });
    return { ...db, settings: { ...db.settings, alibaba: renewed } };
  } catch {
    return db;
  }
}

/**
 * Passes the supplier orders still « à commander » of a customer's order with the Alibaba API.
 * Each failure is noted on its supplier order, which stays for the atelier to pass by hand.
 */
async function passSupplierOrders(orderId: string, onlyId?: string) {
  const db = await readAtelierDb();
  const order = db.orders.find((entry) => entry.id === orderId);
  if (!order) throw new Error("Introuvable.");
  const pending = (order.supplierOrders ?? []).filter((entry) => entry.status === "a_commander" && (!onlyId || entry.id === onlyId));
  const results = new Map<string, { alibabaOrderId?: string; error?: string }>();
  for (const supplierOrder of pending) {
    try {
      results.set(supplierOrder.id, { alibabaOrderId: await passSupplierOrderWithApi(order, supplierOrder, db) });
    } catch (error) {
      results.set(supplierOrder.id, { error: error instanceof Error ? error.message : "Échec de la commande Alibaba." });
    }
  }
  let moved = false;
  const updated = await updateDb((next) => {
    const target = next.orders.find((entry) => entry.id === orderId);
    if (!target) throw new Error("Introuvable.");
    for (const supplierOrder of target.supplierOrders ?? []) {
      const result = results.get(supplierOrder.id);
      if (!result) continue;
      const at = new Date().toISOString();
      if (result.alibabaOrderId) {
        supplierOrder.alibabaOrderId = result.alibabaOrderId;
        supplierOrder.status = "commandee";
        supplierOrder.history = [...(supplierOrder.history ?? []), { status: "commandee", at, note: "Passée par l'API Alibaba, à payer sur Alibaba." }];
      } else {
        supplierOrder.note = `Commande automatique impossible : ${result.error}`;
      }
    }
    moved = syncCustomerStatus(target);
    return target;
  });
  if (moved) await notifyOrderStatus(updated);
  return updated;
}

function setStatus<T extends { id: string; status: string }>(
  list: T[],
  id: string,
  status: string,
  allowed: string[],
) {
  const item = list.find((entry) => entry.id === id);
  if (!item) throw new Error("Introuvable.");
  if (!allowed.includes(status)) throw new Error("Statut inconnu.");
  item.status = status;
  return item;
}

function fail(error: unknown) {
  const message = error instanceof Error ? error.message : "Une erreur est survenue.";
  const status = message === "Accès atelier requis." ? 401 : message === "Introuvable." ? 404 : 400;
  return json({ error: message }, status);
}

