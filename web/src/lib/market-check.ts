import { MIN_MARGIN_RATE, europeCap, marginAt, minimumRetail, sellingPrice } from "@/lib/pricing";
import type { CategoryId, CompetitorOffer } from "@/lib/types";

/** LUMA may not sell above the European reference price (HR, 20/12/2026: « pas plus élevé qu'en France ou en Europe »). */
export const MAX_MARKET_GAP = 0;

export type MarketCheckInput = {
  name: string;
  category: CategoryId | string;
  price: number;
  /** Alibaba purchase and transport: the price is then brought down to the European price if needed. */
  cost?: { purchase: number; transport: number };
  materials?: string[];
  dimensions?: { largeur?: number; profondeur?: number };
};

export type MarketCheck = {
  price: number;
  offers: CompetitorOffer[];
  /** Median of the closest pieces found: the price LUMA is compared with. */
  reference?: number;
  /** Highest price allowed: the reference, rounded down to 10 €. */
  ceiling?: number;
  /** Price given by the cost formula, before it is brought down to the European price. */
  formulaPrice?: number;
  /** Lowest price that keeps the minimum margin. */
  minimum?: number;
  /** Margin left at the final price, as a share of the landed cost. */
  margin?: number;
  /** LUMA price minus the reference, as a share of the reference. */
  gap?: number;
  /** true: sold at or below the European price (with the minimum margin when the cost is known); false: refused; null: no comparable piece found. */
  ok: boolean | null;
  checkedAt: string;
};

const IKEA_CLASSES: Record<string, string[]> = {
  chaises: ["chairs"],
  fauteuils: ["armchairs"],
  canapes: ["sofas", "sofa beds"],
  lits: ["bed frames"],
  matelas: ["mattresses"],
  tables: ["dining tables", "tables"],
  tabourets: ["bar stools", "stools", "stools and benches"],
};

/** Title patterns of each category on the Shopify shops. */
const SHOP_TITLES: Record<string, RegExp> = {
  chaises: /^(lot de \d+ )?chaises?\b(?! de (bar|jardin))/i,
  fauteuils: /^fauteuil\b/i,
  canapes: /^(canap|loveseat|daybed|m[ée]ridienne)/i,
  lits: /^lit\b(?! (b[ée]b[ée]|enfant|[àa] lattes))/i,
  matelas: /^matelas\b(?! (enfant|b[ée]b[ée]))/i,
  tables: /^table\b(?! (basse|de chevet|de jardin|d'appoint))/i,
  tabourets: /^(lot de \d+ )?tabourets?\b/i,
};

const SHOPS = [
  { site: "Meubex", host: "meubex.com" },
  { site: "Rendez-vous Déco", host: "www.rendezvousdeco.com" },
  { site: "Caravane", host: "www.caravane.fr" },
  { site: "Tediber", host: "www.tediber.com" },
];

type ShopItem = {
  site: string;
  title: string;
  url: string;
  image?: string;
  variants: { title: string; price: number }[];
};

const STOP = new Set(["avec", "pour", "sans", "places", "place", "deux", "trois", "quatre", "cm", "lot", "chaise", "chaises", "fauteuil", "canape", "matelas", "table", "tabouret", "lit"]);

function words(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !STOP.has(word));
}

let shopCache: { at: number; items: ShopItem[] } | null = null;

async function fetchJson(url: string, timeout = 8000) {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(timeout), cache: "no-store" });
  if (!response.ok) throw new Error(`${response.status}`);
  return response.json();
}

/** Public product lists of the Shopify shops, kept 6 hours in memory. */
async function shopItems(): Promise<ShopItem[]> {
  if (shopCache && Date.now() - shopCache.at < 6 * 3600_000) return shopCache.items;
  const lists = await Promise.all(
    SHOPS.map(async ({ site, host }) => {
      const items: ShopItem[] = [];
      for (let page = 1; page <= 8; page += 1) {
        const data = (await fetchJson(`https://${host}/products.json?limit=250&page=${page}`).catch(() => null)) as {
          products?: { title: string; handle: string; images?: { src: string }[]; variants: { title: string; price: string; available?: boolean }[] }[];
        } | null;
        const products = data?.products ?? [];
        for (const product of products) {
          const variants = product.variants
            .filter((variant) => variant.available !== false)
            .map((variant) => ({ title: variant.title, price: Number(variant.price) }))
            .filter((variant) => variant.price > 0);
          if (variants.length) {
            items.push({ site, title: product.title, url: `https://${host}/products/${product.handle}`, image: product.images?.[0]?.src, variants });
          }
        }
        if (products.length < 250) break;
      }
      return items;
    }),
  );
  const items = lists.flat();
  if (items.length) shopCache = { at: Date.now(), items };
  return items;
}

function sizeOf(input: MarketCheckInput) {
  const width = input.dimensions?.largeur ?? 0;
  if (!["lits", "matelas"].includes(String(input.category)) || width < 80 || width > 220) return undefined;
  return width <= 95 ? 90 : width <= 125 ? 120 : width <= 145 ? 140 : width <= 165 ? 160 : 180;
}

/** IKEA shops of the other euro countries: the same IKEA item (same itemNo) is priced there too. */
const IKEA_EUROPE = [
  { site: "IKEA Allemagne", path: "de/de" },
  { site: "IKEA Espagne", path: "es/es" },
  { site: "IKEA Italie", path: "it/it" },
  { site: "IKEA Pays-Bas", path: "nl/nl" },
  { site: "IKEA Belgique", path: "be/fr" },
];

type IkeaProduct = {
  name: string;
  typeName: string;
  itemNo?: string;
  itemMeasureReferenceText?: string;
  pipUrl: string;
  mainImageUrl?: string;
  filterClass?: string;
  salesPrice?: { numeral?: number };
};

async function ikeaSearch(path: string, query: string, size: number): Promise<IkeaProduct[]> {
  const data = (await fetchJson(
    `https://sik.search.blue.cdtapps.com/${path}/search-result-page?q=${encodeURIComponent(query)}&types=PRODUCT&size=${size}`,
  ).catch(() => null)) as { searchResultPage?: { products?: { main?: { items?: { product?: IkeaProduct }[] } } } } | null;
  return (data?.searchResultPage?.products?.main?.items ?? []).map((item) => item.product).filter((product): product is IkeaProduct => !!product);
}

/** The same IKEA items as found in France, at their price in the other euro countries. */
async function ikeaEuropeOffers(found: IkeaProduct[]): Promise<CompetitorOffer[]> {
  const lookups = found.flatMap((product) =>
    product.itemNo
      ? IKEA_EUROPE.map(async (shop) => {
          const match = (await ikeaSearch(shop.path, product.itemNo!, 3)).find((item) => item.itemNo === product.itemNo);
          const price = match?.salesPrice?.numeral ?? 0;
          if (!match || price <= 0) return null;
          return {
            site: shop.site,
            name: [match.name, match.typeName, match.itemMeasureReferenceText].filter(Boolean).join(" "),
            url: match.pipUrl,
            price,
            ...(match.mainImageUrl ? { image: match.mainImageUrl } : {}),
            similar: true,
          } satisfies CompetitorOffer;
        })
      : [],
  );
  return (await Promise.all(lookups)).filter((offer): offer is NonNullable<typeof offer> => offer !== null);
}

async function ikeaOffers(input: MarketCheckInput): Promise<CompetitorOffer[]> {
  const classes = IKEA_CLASSES[String(input.category)];
  if (!classes) return [];
  const size = sizeOf(input);
  const query = `${input.name.replace(/\d+/g, " ").replace(/\s+/g, " ").trim()}${size ? ` ${size}x200` : ""}`;
  const found = await ikeaSearch("fr/fr", query, 24);
  const products = found
    .filter((product) => product && classes.includes(product.filterClass ?? "") && (product.salesPrice?.numeral ?? 0) > 0);
  const sized = size ? products.filter((product) => product?.itemMeasureReferenceText?.includes(`${size}x`)) : products;
  const picked = (sized.length ? sized : products).slice(0, 3);
  const france = picked.map((product) => ({
    site: "IKEA France",
    name: [product!.name, product!.typeName, product!.itemMeasureReferenceText].filter(Boolean).join(" "),
    url: product!.pipUrl,
    price: product!.salesPrice!.numeral!,
    ...(product!.mainImageUrl ? { image: product!.mainImageUrl } : {}),
    similar: true,
  }));
  return [...france, ...(await ikeaEuropeOffers(picked))];
}

async function shopOffers(input: MarketCheckInput): Promise<CompetitorOffer[]> {
  const pattern = SHOP_TITLES[String(input.category)];
  if (!pattern) return [];
  const wanted = new Set(words([input.name, ...(input.materials ?? [])].join(" ")));
  const size = sizeOf(input);
  const scored = (await shopItems().catch(() => []))
    .filter((item) => pattern.test(item.title))
    .map((item) => ({ item, score: words(item.title).filter((word) => wanted.has(word)).length }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
  const picked: CompetitorOffer[] = [];
  const sites = new Map<string, number>();
  for (const { item } of scored) {
    if ((sites.get(item.site) ?? 0) >= 2 || picked.length >= 4) continue;
    const sized = size ? item.variants.filter((variant) => variant.title.includes(`${size} x`)) : [];
    const variant = (sized.length ? sized : item.variants).reduce((low, current) => (current.price < low.price ? current : low));
    const lot = Number(/lot de (\d+)/i.exec(item.title)?.[1] ?? /^(\d+) chaises/i.exec(item.title)?.[1] ?? 1) || 1;
    picked.push({
      site: item.site,
      name: lot > 1 ? `${item.title} · prix par pièce, vendu par ${lot}` : sized.length ? `${item.title} (${variant.title})` : item.title,
      url: item.url,
      price: Math.round((variant.price / lot) * 100) / 100,
      ...(item.image ? { image: item.image } : {}),
      similar: true,
    });
    sites.set(item.site, (sites.get(item.site) ?? 0) + 1);
  }
  return picked;
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * Looks for comparable pieces sold in Europe: IKEA France and the same IKEA items in Germany, Spain,
 * Italy, the Netherlands and Belgium, plus Meubex, Rendez-vous Déco, Caravane and Tediber.
 * Brings the LUMA price down to their median price and says whether the minimum margin is still kept.
 */
export async function checkMarket(input: MarketCheckInput): Promise<MarketCheck> {
  const [ikea, shops] = await Promise.all([ikeaOffers(input), shopOffers(input)]);
  const offers = [...ikea, ...shops];
  const checkedAt = new Date().toISOString();
  const cost = input.cost && input.cost.purchase > 0 && input.cost.transport >= 0 ? input.cost : undefined;
  if (!offers.length) return { price: cost ? sellingPrice(cost.purchase, cost.transport) : input.price, offers, ok: null, checkedAt };
  const reference = Math.round(median(offers.map((offer) => offer.price)) * 100) / 100;
  const ceiling = europeCap(reference * (1 + MAX_MARKET_GAP));
  if (cost) {
    const formulaPrice = sellingPrice(cost.purchase, cost.transport);
    const price = sellingPrice(cost.purchase, cost.transport, reference * (1 + MAX_MARKET_GAP));
    const minimum = minimumRetail(cost.purchase, cost.transport);
    const margin = marginAt(price, cost.purchase, cost.transport);
    const gap = (price - reference) / reference;
    return { price, formulaPrice, minimum, margin, offers, reference, ceiling, gap, ok: margin >= MIN_MARGIN_RATE - 0.005 && price <= ceiling, checkedAt };
  }
  const gap = (input.price - reference) / reference;
  return { price: input.price, offers, reference, ceiling, gap, ok: input.price <= ceiling, checkedAt };
}
