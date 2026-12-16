import { accessTokenOf, alibabaCall, alibabaStatus } from "./alibaba";
import { extractDetailData, fetchAlibabaPage, type ListingData } from "./alibaba-page";
import { uid } from "./format";
import type {
  Database,
  Order,
  Product,
  SupplierCheck,
  SupplierCheckIssue,
  SupplierCheckLine,
  SupplierOrder,
  SupplierOrderStatus,
  Warehouse,
} from "./types";

/**
 * Before a customer's order is accepted, each piece is checked on its Alibaba listing:
 * the listing still exists, the chosen colour is still sold and in stock, and the
 * supplier's minimum, price and lead time are noted for the atelier.
 * Once the order is accepted, one supplier order per supplier is prepared; the atelier
 * passes it on Alibaba (or the Alibaba API passes it, when ALIBABA_AUTO_ORDER=1).
 */

type Listing =
  | { kind: "ok"; data: ListingData; html: string }
  | { kind: "gone" }
  | { kind: "unreadable"; reason: string };

const CACHE_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; listing: Listing }>();

function listingUrl(source: NonNullable<Product["source"]>) {
  // french.alibaba.com shows prices in euros and asks for a captcha less often than www.
  return source.productId ? `https://french.alibaba.com/product-detail/x_${source.productId}.html` : source.url;
}

type ApiSku = {
  sku_id?: number | string;
  status?: string;
  image?: string;
  ladder_price?: { min_quantity?: number | string; max_quantity?: number | string; price?: number | string; currency?: string }[];
  sku_attr_list?: { attr_name_id?: number | string; attr_name_desc?: string; attr_value_id?: number | string; attr_value_desc?: string; attr_value_image?: string }[];
};
type ApiProduct = {
  product_id?: number | string;
  title?: string;
  status?: string;
  is_inquiry?: boolean | string;
  min_order_quantity?: number | string;
  skus?: ApiSku[];
};

const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

/**
 * With LUMA's Alibaba account connected, the listing comes from the Open Platform
 * (/eco/buyer/product/description and /eco/buyer/product/inventory), turned into the same shape as a product page.
 */
async function readListingFromApi(productId: string, accessToken: string): Promise<Listing> {
  const described = await alibabaCall("/eco/buyer/product/description", { query_req: { product_id: productId, country: "FR", currency: "USD" } }, accessToken);
  const product = described.result?.result_data as ApiProduct | undefined;
  if (!product || typeof product !== "object") return { kind: "unreadable", reason: "Alibaba n'a pas renvoyé la fiche." };
  if (product.status && product.status !== "PRODUCT_ONLINE") return { kind: "gone" };

  const stock = new Map<string, number>();
  try {
    const inventory = await alibabaCall("/eco/buyer/product/inventory", { inv_req: { product_id: productId, shipping_from: "CN" } }, accessToken);
    for (const group of list<{ inventory_list?: unknown }>(inventory.result?.result_data)) {
      for (const item of list<{ sku_id?: string | number; inventory_count?: string | number }>(group.inventory_list)) {
        if (item.sku_id !== undefined) stock.set(String(item.sku_id), (stock.get(String(item.sku_id)) ?? 0) + (Number(item.inventory_count) || 0));
      }
    }
  } catch {
    // Stock unknown: the rest of the check still applies.
  }

  // Attribute and value ids are not always given: names stand in for them.
  const attrIds = new Map<string, number>();
  const valueIds = new Map<string, number>();
  const idOf = (map: Map<string, number>, key: string, given?: number | string) => {
    if (given !== undefined && given !== "" && Number.isFinite(Number(given))) return Number(given);
    if (!map.has(key)) map.set(key, -(map.size + 1));
    return map.get(key)!;
  };
  const attrs = new Map<number, { id: number; name: string; values: Map<number, { id: number; name: string; usable: boolean; originImage?: string }> }>();
  const skuInfoMap: Record<string, { id: string }> = {};
  const skuInventory: Record<string, { warehouseInventoryList: { inventoryCount: number }[] }> = {};
  const skus = list<ApiSku>(product.skus);
  for (const sku of skus) {
    const skuId = String(sku.sku_id ?? "");
    if (!skuId) continue;
    const usable = !sku.status || sku.status === "NORMAL";
    const parts: string[] = [];
    for (const value of list<NonNullable<ApiSku["sku_attr_list"]>[number]>(sku.sku_attr_list)) {
      const attrName = String(value.attr_name_desc ?? "");
      const valueName = String(value.attr_value_desc ?? "");
      const attrId = idOf(attrIds, attrName, value.attr_name_id);
      const valueId = idOf(valueIds, `${attrName}|${valueName}`, value.attr_value_id);
      const attr = attrs.get(attrId) ?? { id: attrId, name: attrName, values: new Map() };
      const known = attr.values.get(valueId);
      const image = value.attr_value_image || sku.image;
      attr.values.set(valueId, {
        id: valueId,
        name: valueName,
        usable: (known?.usable ?? false) || usable,
        ...(known?.originImage || image ? { originImage: known?.originImage || image } : {}),
      });
      attrs.set(attrId, attr);
      parts.push(`${attrId}:${valueId};`);
    }
    skuInfoMap[parts.join("")] = { id: skuId };
    if (stock.has(skuId)) skuInventory[skuId] = { warehouseInventoryList: [{ inventoryCount: usable ? stock.get(skuId)! : 0 }] };
  }
  const ladder = list<NonNullable<ApiSku["ladder_price"]>[number]>(skus[0]?.ladder_price).map((step) => ({
    price: Number(step.price),
    min: Number(step.min_quantity ?? 1),
    max: Number(step.max_quantity ?? -1),
  }));
  const listing: ListingData = {
    product: {
      productId: String(product.product_id ?? productId),
      subject: product.title || "Fiche Alibaba",
      moq: Number(product.min_order_quantity) || undefined,
      tradeAvailable: !(product.is_inquiry === true || product.is_inquiry === "true"),
      sku: {
        skuAttrs: [...attrs.values()].map((attr) => ({ id: attr.id, name: attr.name, values: [...attr.values.values()] })),
        skuInfoMap,
      },
      // The API gives prices in US dollars: they are kept out of the cost comparison.
      price: { currencyRule: { currencyPattern: "${0}" }, productLadderPrices: ladder },
    },
    inventory: { skuInventory },
  };
  return { kind: "ok", data: listing, html: "" };
}

async function readListing(source: NonNullable<Product["source"]>, accessToken: string): Promise<Listing> {
  if (alibabaStatus().configured && accessToken && source.productId) {
    const key = `api:${source.productId}`;
    const cached = cache.get(key);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.listing;
    let listing: Listing;
    try {
      listing = await readListingFromApi(source.productId, accessToken);
    } catch (error) {
      // The product may simply not be open to dropshipping: fall back to reading the page.
      listing = { kind: "unreadable", reason: error instanceof Error ? error.message : "API Alibaba indisponible." };
    }
    cache.set(key, { at: Date.now(), listing });
    if (listing.kind !== "unreadable") return listing;
  }
  const url = listingUrl(source);
  const cached = cache.get(url);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.listing;
  let listing: Listing;
  try {
    const html = await Promise.race([
      fetchAlibabaPage(url),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Alibaba ne répond pas.")), process.env.ALIBABA_FETCH_PROXY ? 25000 : 9000)),
    ]);
    const data = extractDetailData(html)?.globalData;
    if (data?.product?.subject) listing = { kind: "ok", data, html };
    else if (/Product Not Available|produit n.est pas disponible|n.est plus disponible/i.test(html)) listing = { kind: "gone" };
    else listing = { kind: "unreadable", reason: "Alibaba a renvoyé une page sans fiche (captcha ou page bloquée)." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    listing = /404|410/.test(message) ? { kind: "gone" } : { kind: "unreadable", reason: message || "Alibaba ne répond pas." };
  }
  cache.set(url, { at: Date.now(), listing });
  return listing;
}

/** "https://sc04.alicdn.com/kf/H8614…U.jpg_250x250.jpg" → "h8614…u.jpg" */
function imageFile(url?: string) {
  if (!url) return "";
  const last = url.split("?")[0].split("/").pop() ?? "";
  return last.replace(/_\d+x\d+\.\w+$/, "").toLowerCase();
}

type Variant = { attrId?: number; valueId?: number; name: string; image?: string; usable: boolean };

/** Finds the Alibaba variant of the colour chosen on LUMA: by its photo first, then by its name. */
function findVariant(product: Product, color: string, data: ListingData): Variant | null | "ambiguous" {
  const attrs = data.product?.sku?.skuAttrs ?? [];
  const chosen = product.colors.find((entry) => entry.name === color);
  const file = imageFile(chosen?.image);
  const all = attrs.flatMap((attr) =>
    (attr.values ?? []).map((value) => ({
      attrId: attr.id,
      valueId: value.id,
      name: String(value.name ?? ""),
      image: value.originImage || value.largeImage,
      files: [value.fileName, value.originImage, value.largeImage].map((entry) => imageFile(entry ?? "")).filter(Boolean),
      usable: value.usable !== false,
      attrName: String(attr.name ?? ""),
    })),
  );
  const byImage = file ? all.find((value) => value.files.includes(file)) : undefined;
  if (byImage) return byImage;
  const byName = all.find((value) => value.name.trim().toLowerCase() === color.trim().toLowerCase());
  if (byName) return byName;
  const colourAttrs = attrs.filter((attr) => /couleur|colou?r|coloris|tissu|fabric/i.test(String(attr.name ?? "")));
  const colourValues = colourAttrs.flatMap((attr) => attr.values ?? []);
  if (colourValues.length === 0) return null; // the listing sells a single version
  if (colourValues.length === 1 && product.colors.length === 1) {
    const only = all.find((value) => value.valueId === colourValues[0].id && /couleur|colou?r|coloris|tissu|fabric/i.test(value.attrName));
    return only ?? null;
  }
  return "ambiguous";
}

/** SKU ids whose combination contains the chosen variant (all SKUs when no variant). */
function skusFor(data: ListingData, variant: Variant | null) {
  const map = data.product?.sku?.skuInfoMap ?? {};
  return Object.entries(map)
    .filter(([key]) => !variant || variant.attrId === undefined || key.split(";").includes(`${variant.attrId}:${variant.valueId}`))
    .map(([, value]) => String(value.id ?? ""))
    .filter(Boolean);
}

function stockOf(data: ListingData, skuId: string) {
  const entry = data.inventory?.skuInventory?.[skuId];
  if (!entry?.warehouseInventoryList) return undefined;
  return entry.warehouseInventoryList.reduce((sum, item) => sum + (Number(item.inventoryCount) || 0), 0);
}

function priceFor(data: ListingData, quantity: number) {
  const pattern = data.product?.price?.currencyRule?.currencyPattern ?? "";
  if (!/€/.test(pattern)) return undefined;
  const ladder = data.product?.price?.productLadderPrices ?? [];
  const step = ladder.find((entry) => quantity >= Number(entry.min ?? 0) && (Number(entry.max ?? -1) < 0 || quantity <= Number(entry.max))) ?? ladder[0];
  const price = Number(step?.price);
  return Number.isFinite(price) && price > 0 ? price : undefined;
}

function leadDays(data: ListingData, quantity: number) {
  const list = data.trade?.leadTimeInfo?.ladderPeriodList ?? [];
  const step = list.find((entry) => quantity >= Number(entry.minQuantity ?? 0) && quantity <= Number(entry.maxQuantity ?? Infinity)) ?? list[list.length - 1];
  const days = Number(step?.processPeriod);
  return Number.isFinite(days) && days > 0 ? days : undefined;
}

async function checkLine(product: Product, color: string, quantity: number, accessToken: string): Promise<SupplierCheckLine> {
  const line: SupplierCheckLine = { productId: product.id, name: product.name, color, quantity, state: "verifie", issues: [] };
  const source = product.source;
  if (!source?.url) return { ...line, state: "sans_fournisseur" };
  const issues: SupplierCheckIssue[] = [];
  const supplier: NonNullable<SupplierCheckLine["supplier"]> = {
    name: source.supplier?.name ?? "Fournisseur Alibaba",
    ...(source.supplier?.storeUrl ? { storeUrl: source.supplier.storeUrl } : {}),
    url: source.url,
    ...(source.productId ? { productId: source.productId } : {}),
    quantity,
  };

  const listing = await readListing(source, accessToken);
  if (listing.kind === "gone") {
    return { ...line, state: "bloque", supplier, issues: [{ level: "blocking", code: "gone", message: `${product.name} n'est plus disponible.` }] };
  }
  if (listing.kind === "unreadable") {
    return { ...line, state: "non_verifie", supplier, issues: [{ level: "warning", message: `Fiche Alibaba non vérifiée : ${listing.reason}` }] };
  }
  const data = listing.data;

  const variant = findVariant(product, color, data);
  if (variant === "ambiguous") {
    issues.push({ level: "warning", message: `Variante Alibaba du coloris « ${color} » introuvable : la choisir sur la fiche.` });
  } else if (variant) {
    supplier.variant = variant.name;
    if (variant.image) supplier.variantImage = variant.image.startsWith("//") ? `https:${variant.image}` : variant.image;
    if (!variant.usable) issues.push({ level: "blocking", message: `Le coloris ${color} de ${product.name} n'est plus disponible.` });
  }

  const moqRaw = Math.round(Number(data.product?.moq ?? data.product?.price?.productLadderPrices?.[0]?.min));
  const moq = Number.isFinite(moqRaw) && moqRaw > 1 ? moqRaw : undefined;
  if (moq) supplier.moq = moq;
  supplier.quantity = Math.max(quantity, moq ?? 1);
  if (moq && moq > quantity) {
    issues.push({ level: "warning", message: `Le fournisseur vend par ${moq} minimum : ${moq} à commander pour ${quantity} vendu(s).` });
  }

  const skus = skusFor(data, variant === "ambiguous" ? null : variant);
  if (variant !== "ambiguous" && skus.length >= 1) {
    const withStock = skus.map((id) => ({ id, stock: stockOf(data, id) }));
    const best = withStock.sort((a, b) => (b.stock ?? Infinity) - (a.stock ?? Infinity))[0];
    supplier.skuId = best.id;
    if (best.stock !== undefined) {
      supplier.stock = best.stock;
      if (best.stock < supplier.quantity) {
        issues.push({
          level: "blocking",
          message: best.stock <= 0 ? `${product.name} (${color}) est en rupture de stock.` : `Il ne reste que ${best.stock} ${product.name} (${color}) disponible(s).`,
        });
      }
    }
    if (skus.length > 1) issues.push({ level: "warning", message: `Plusieurs variantes Alibaba pour ce coloris (taille…) : vérifier ${best.id}.` });
  }

  const cost = priceFor(data, supplier.quantity);
  if (cost) {
    supplier.unitCost = cost;
    if (source.purchase && cost > source.purchase * 1.1) {
      issues.push({ level: "warning", message: `Prix fournisseur en hausse : ${cost.toFixed(2)} € au lieu de ${source.purchase.toFixed(2)} €.` });
    }
  }
  const days = leadDays(data, supplier.quantity);
  if (days) supplier.leadDays = days;
  supplier.buyNow = data.product?.tradeAvailable === true;
  if (!supplier.buyNow) {
    issues.push({ level: "warning", message: "Pas d'achat direct sur cette fiche : passer la commande par « Contacter le fournisseur » / « Démarrer la commande »." });
  }

  const blocked = issues.some((issue) => issue.level === "blocking");
  return { ...line, state: blocked ? "bloque" : "verifie", supplier, issues };
}

/** Pieces for which the strict mode refuses an order when Alibaba could not be read. */
function strict() {
  return process.env.LUMA_STRICT_SUPPLIER_CHECK === "1";
}

/** Checks every line of a cart against Alibaba. */
export async function checkSupplierAvailability(
  db: Database,
  items: { productId: string; quantity: number; color: string }[],
): Promise<SupplierCheck> {
  const accessToken = accessTokenOf(db);
  const lines = await Promise.all(
    (items ?? []).map(async (item) => {
      const product = db.products.find((entry) => entry.id === item.productId);
      const quantity = Math.max(1, Math.round(Number(item.quantity)) || 1);
      const color = String(item.color ?? "").slice(0, 40);
      if (!product) {
        return {
          productId: String(item.productId),
          name: "Pièce",
          color,
          quantity,
          state: "bloque",
          issues: [{ level: "blocking", message: "Cette pièce n'existe plus." }],
        } satisfies SupplierCheckLine;
      }
      const line = await checkLine(product, color, quantity, accessToken);
      if (line.state === "non_verifie" && strict()) {
        line.issues.unshift({ level: "blocking", message: `La disponibilité de ${product.name} n'a pas pu être confirmée. Réessayez dans quelques minutes.` });
        line.state = "bloque";
      }
      return line;
    }),
  );
  return {
    checkedAt: new Date().toISOString(),
    ok: lines.every((line) => line.state !== "bloque"),
    lines,
  };
}

/** What a customer sees of the check: only what stops the order, never the supplier. */
export function publicCheck(check: SupplierCheck) {
  return {
    ok: check.ok,
    checkedAt: check.checkedAt,
    lines: check.lines.map((line) => ({
      productId: line.productId,
      color: line.color,
      available: line.state !== "bloque",
      /** false when the maker's listing could not be read just now (the atelier confirms by hand). */
      verified: line.state === "verifie" || line.state === "sans_fournisseur",
      ...(line.supplier?.leadDays ? { leadDays: line.supplier.leadDays } : {}),
      messages: line.issues.filter((issue) => issue.level === "blocking").map((issue) => issue.message),
    })),
  };
}

/** The reason to give a customer when the check refuses the order. */
export function blockingMessage(check: SupplierCheck) {
  return check.lines.flatMap((line) => line.issues.filter((issue) => issue.level === "blocking").map((issue) => issue.message)).join(" ");
}

/** Pieces whose listing is gone are taken off sale, so other customers do not order them. */
export function withdrawGoneProducts(db: Database, check: SupplierCheck) {
  const gone = check.lines.filter((line) => line.issues.some((issue) => issue.code === "gone"));
  for (const line of gone) {
    const product = db.products.find((entry) => entry.id === line.productId);
    if (product) product.availability = "indisponible";
  }
  return gone.length;
}

/** One supplier order per supplier, with the exact listing, variant and quantity to buy. */
export function buildSupplierOrders(check: SupplierCheck): SupplierOrder[] {
  const groups = new Map<string, SupplierOrder>();
  const now = new Date().toISOString();
  for (const line of check.lines) {
    if (!line.supplier) continue;
    const key = line.supplier.storeUrl || line.supplier.name;
    const order =
      groups.get(key) ??
      ({
        id: uid("fou"),
        supplier: line.supplier.name,
        ...(line.supplier.storeUrl ? { storeUrl: line.supplier.storeUrl } : {}),
        status: "a_commander",
        lines: [],
        history: [{ status: "a_commander", at: now }],
      } satisfies SupplierOrder);
    order.lines.push({
      productId: line.productId,
      name: line.name,
      color: line.color,
      url: line.supplier.url,
      ...(line.supplier.productId ? { alibabaProductId: line.supplier.productId } : {}),
      ...(line.supplier.skuId ? { skuId: line.supplier.skuId } : {}),
      ...(line.supplier.variant ? { variant: line.supplier.variant } : {}),
      ...(line.supplier.variantImage ? { variantImage: line.supplier.variantImage } : {}),
      quantity: line.supplier.quantity,
      ...(line.supplier.unitCost ? { unitCost: line.supplier.unitCost } : {}),
    });
    groups.set(key, order);
  }
  return [...groups.values()];
}

const supplierStatuses: SupplierOrderStatus[] = ["a_commander", "commandee", "payee", "expediee", "recue_entrepot", "probleme", "annulee"];
const placed: SupplierOrderStatus[] = ["commandee", "payee", "expediee", "recue_entrepot"];

/**
 * When every supplier order is passed, the customer's order moves to « En préparation »;
 * returns true when the customer's status changed (so the app can be notified).
 */
export function syncCustomerStatus(order: Order) {
  const active = (order.supplierOrders ?? []).filter((entry) => entry.status !== "annulee");
  if (!active.length || order.status !== "confirmee") return false;
  if (!active.every((entry) => placed.includes(entry.status))) return false;
  order.status = "en_preparation";
  order.statusHistory = [...(order.statusHistory ?? []), { status: "en_preparation", at: new Date().toISOString() }];
  return true;
}

/** Atelier update of one supplier order: status, Alibaba order number, tracking, note. */
export function updateSupplierOrder(
  order: Order,
  input: { id?: string; status?: string; alibabaOrderId?: string; tracking?: string; note?: string },
) {
  const target = order.supplierOrders?.find((entry) => entry.id === input.id);
  if (!target) throw new Error("Commande fournisseur introuvable.");
  const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
  if (typeof input.alibabaOrderId === "string") target.alibabaOrderId = clean(input.alibabaOrderId, 40);
  if (typeof input.tracking === "string") target.tracking = clean(input.tracking, 80);
  if (typeof input.note === "string") target.note = clean(input.note, 500);
  let status = input.status as SupplierOrderStatus | undefined;
  // Entering the Alibaba order number means the order is passed.
  if (!status && target.alibabaOrderId && target.status === "a_commander") status = "commandee";
  if (status && status !== target.status) {
    if (!supplierStatuses.includes(status)) throw new Error("Statut inconnu.");
    target.status = status;
    target.history = [...(target.history ?? []), { status, at: new Date().toISOString() }];
  }
  return syncCustomerStatus(order);
}

/** Supplier orders still to pass are prepared again from a new check (after a correction in the atelier). */
export function refreshSupplierOrders(order: Order, check: SupplierCheck) {
  order.supplierCheck = check;
  const kept = (order.supplierOrders ?? []).filter((entry) => entry.status !== "a_commander");
  const keptProducts = new Set(kept.flatMap((entry) => entry.lines.map((line) => `${line.productId}|${line.color}`)));
  const fresh = buildSupplierOrders({ ...check, lines: check.lines.filter((line) => !keptProducts.has(`${line.productId}|${line.color}`)) });
  order.supplierOrders = [...kept, ...fresh];
}

export function cleanWarehouse(input: Partial<Warehouse> | undefined): Warehouse {
  const clean = (value: unknown, max = 120) => String(value ?? "").trim().slice(0, max);
  return {
    contact: clean(input?.contact, 80),
    phone: clean(input?.phone, 40),
    address: clean(input?.address, 240),
    city: clean(input?.city, 80),
    province: clean(input?.province, 80),
    zip: clean(input?.zip, 20),
    country: clean(input?.country, 40) || "China",
    mark: clean(input?.mark, 80),
  };
}

/** Automatic ordering through the Alibaba API: needs the API keys, LUMA's connected account and ALIBABA_AUTO_ORDER=1. */
export function autoOrderingEnabled(db?: Pick<Database, "settings">) {
  const status = alibabaStatus(db);
  return status.configured && status.authorized && process.env.ALIBABA_AUTO_ORDER === "1";
}

/**
 * Passes one supplier order with Alibaba's « buy now » API (Dropshipping / Trade Assurance),
 * delivered to the carrier's warehouse in China. Payment stays in the atelier, on Alibaba.
 */
export async function passSupplierOrderWithApi(order: Order, supplierOrder: SupplierOrder, db: Pick<Database, "settings">) {
  const warehouse = db.settings?.warehouse;
  if (!autoOrderingEnabled(db)) throw new Error("La commande automatique Alibaba n'est pas activée.");
  if (!warehouse?.address) throw new Error("Renseignez l'adresse de l'entrepôt du transporteur dans l'atelier.");
  const missing = supplierOrder.lines.filter((line) => !line.alibabaProductId || !line.skuId);
  if (missing.length) throw new Error(`Variante Alibaba à préciser pour : ${missing.map((line) => line.name).join(", ")}.`);
  const data = await alibabaCall(
    "/buynow/order/create",
    {
    channel_refer_id: order.id,
    remark: [warehouse.mark, `LUMA ${order.id}`].filter(Boolean).join(" · "),
    product_list: supplierOrder.lines.map((line) => ({
      product_id: line.alibabaProductId,
      sku_id: line.skuId,
      quantity: String(line.quantity),
    })),
    properties: { platform: "LUMA", orderId: order.id },
    logistics_detail: {
      dispatch_location: "CN",
      shipment_address: {
        contact_person: warehouse.contact,
        telephone: { country: "+86", number: warehouse.phone },
        address: warehouse.address,
        city: warehouse.city,
        province: warehouse.province,
        zip: warehouse.zip,
        country: warehouse.country,
        country_code: "CN",
      },
    },
    },
    accessTokenOf(db),
  );
  const id = JSON.stringify(data).match(/"(?:trade_id|order_id|tradeId|orderId)"\s*:\s*"?(\d+)/)?.[1];
  if (!id) throw new Error("Alibaba n'a pas renvoyé de numéro de commande.");
  return id;
}
