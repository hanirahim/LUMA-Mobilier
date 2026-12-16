import type { Product } from "./types";

const ALLOWED_HOST = /(^|\.)alibaba\.(com|co\.uk|fr|de|es|it)$/i;

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
  Accept: "text/html,application/xhtml+xml",
};

/** Shipping and carrier details stay out of the product characteristics. */
const TRANSPORT_ATTRIBUTE = /emballage|packag|packing|courrier|livraison|delivery|shipping|exp[ée]dition|transport|logisti|\bport\b|d[ée]lai|lead time|colis|carton|forfait|volume|cbm|poids brut|gross weight/i;
/** Purchase terms between LUMA and the supplier: kept in the atelier, not shown as characteristics. */
const TRADE_ATTRIBUTE = /^(moq|minimum.*|quantit[ée] minimale.*|(modalit[ée]s|conditions?) (de paiement|de prix|tarifaires)|(mode|m[ée]thode) de paiement|paiement|payment( terms?| method)?|oem|odm|fabricant d.[ée]quipement d.origine|price terms?|incoterms?|unit[ée]s de vente|selling units?)$/i;
/** The supplier's brand and reference stay private: they would point customers to the supplier. */
const SUPPLIER_ATTRIBUTE = /^(marque|marque nom|nom de (la )?marque|brand( name)?|num[ée]ro de (type|mod[èe]le)|model( number)?|r[ée]f[ée]rence)$/i;

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Keeps every listed characteristic except shipping, purchase terms and the supplier's brand and reference,
 * merging repeated names ("Application", "Couleur"…) into one line.
 */
export function normalizeSpecs(pairs: [string, string][]) {
  const merged = new Map<string, { name: string; values: string[] }>();
  for (const [rawName, rawValue] of pairs) {
    // "MOQ :" and similar labels end with a colon on some listings.
    const name = decodeEntities(rawName).replace(/\s*:\s*$/, "");
    const value = decodeEntities(rawValue);
    if (!name || !value || TRANSPORT_ATTRIBUTE.test(name) || TRADE_ATTRIBUTE.test(name) || SUPPLIER_ATTRIBUTE.test(name)) continue;
    const key = name.toLowerCase();
    const entry = merged.get(key) ?? { name: name.charAt(0).toUpperCase() + name.slice(1), values: [] };
    for (const part of value.split(/,\s+/)) {
      const clean = part.trim();
      // Colour options numbered "1", "2"… or "Autre-3" say nothing to a customer.
      if (/^(\d+|autre-\d+|other-\d+)$/i.test(clean)) continue;
      if (clean && !entry.values.some((known) => known.toLowerCase() === clean.toLowerCase())) entry.values.push(clean);
    }
    merged.set(key, entry);
  }
  return Array.from(merged.values())
    .filter((entry) => entry.values.length)
    .map((entry) => ({ name: entry.name, value: entry.values.join(", ") }));
}

const MATERIAL_ATTRIBUTES = /^(material|main material|matériel|matériau|matière|matière principale|matériau principal)$/i;

type DetailProduct = {
  productId?: number | string;
  subject?: string;
  moq?: number | string;
  mediaItems?: { group?: string; imageUrl?: { big?: string } }[];
  productBasicProperties?: { attrName?: string; attrValue?: string }[];
  productKeyIndustryProperties?: { attrName?: string; attrValue?: string }[];
  productOtherProperties?: { attrName?: string; attrValue?: string }[];
  tradeAvailable?: boolean;
  sku?: {
    skuAttrs?: {
      id?: number;
      name?: string;
      values?: { id?: number; name?: string; usable?: boolean; fileName?: string; largeImage?: string; originImage?: string }[];
    }[];
    skuInfoMap?: Record<string, { id?: number | string }>;
  };
  price?: {
    formatLadderPrice?: string;
    unit?: string;
    currencyRule?: { currencyPattern?: string };
    productLadderPrices?: { price?: number; min?: number; max?: number }[];
  };
};

export type AlibabaDraft = {
  name: string;
  details: string;
  materials: string[];
  images: string[];
  specs: { name: string; value: string }[];
  dimensions?: Product["dimensions"];
  source: NonNullable<Product["source"]>;
};

export function checkAlibabaUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("Collez le lien complet de la fiche Alibaba.");
  }
  if (url.protocol !== "https:" || !ALLOWED_HOST.test(url.hostname)) {
    throw new Error("Le lien doit venir d'alibaba.com.");
  }
  if (!/\/product-detail\//.test(url.pathname)) {
    throw new Error("Le lien doit mener à une fiche produit (…/product-detail/…).");
  }
  url.search = "";
  url.hash = "";
  return url.toString();
}

/**
 * Alibaba answers data-centre servers (Vercel) with a captcha. ALIBABA_FETCH_PROXY can name a
 * scraping service that fetches the page for us, with {url} where the listing's address goes,
 * e.g. https://api.scraperapi.com/?api_key=KEY&country_code=fr&url={url}
 */
function throughProxy(url: string) {
  const template = process.env.ALIBABA_FETCH_PROXY ?? "";
  return template.includes("{url}") ? template.replace("{url}", encodeURIComponent(url)) : url;
}

export async function fetchAlibabaPage(url: string) {
  const response = await fetch(throughProxy(url), { headers: BROWSER_HEADERS, redirect: "follow", cache: "no-store" });
  if (!response.ok) throw new Error(`Alibaba a répondu ${response.status}.`);
  return response.text();
}

/** What a product page says about stock, minimum and whether it can be bought online. */
export type ListingData = {
  product?: DetailProduct;
  inventory?: {
    skuInventory?: Record<string, { warehouseInventoryList?: { inventoryCount?: number }[] }>;
  };
  trade?: {
    leadTimeInfo?: { ladderPeriodList?: { minQuantity?: number; maxQuantity?: number; processPeriod?: number }[] };
  };
};

/** Reads the JSON object assigned to `window.detailData` in a product page. */
export function extractDetailData(html: string): { globalData?: ListingData } | null {
  const marker = /window\.detailData\s*=\s*\{/.exec(html);
  if (!marker) return null;
  const start = marker.index + marker[0].length - 1;
  if (start < 0) return null;
  let depth = 0;
  let quote = "";
  for (let i = start; i < html.length; i += 1) {
    const char = html[i];
    if (quote) {
      if (char === "\\") i += 1;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function cleanUrl(image: string) {
  const absolute = image.startsWith("//") ? `https:${image}` : image;
  return absolute.replace(/^http:/, "https:");
}

export function parseAlibabaPage(html: string, url: string): AlibabaDraft {
  if (/Product Not Available/i.test(html.slice(0, 4000)) && !/window\.detailData\s*=/.test(html)) {
    throw new Error("Cette fiche n'existe plus sur Alibaba.");
  }
  const product = extractDetailData(html)?.globalData?.product;
  if (!product?.subject) {
    throw new Error(
      "Alibaba n'a pas renvoyé la fiche (page bloquée ou captcha). Ouvrez la fiche dans votre navigateur, affichez le code source (Ctrl+U), copiez tout et collez-le dans le champ prévu.",
    );
  }

  const subject = product.subject.trim();
  const images = Array.from(
    new Set(
      (product.mediaItems ?? [])
        .filter((item) => item.group === "photos" && item.imageUrl?.big)
        .map((item) => cleanUrl(String(item.imageUrl!.big))),
    ),
  ).slice(0, 8);

  const pairs: [string, string][] = [
    ...(product.productBasicProperties ?? []),
    ...(product.productKeyIndustryProperties ?? []),
    ...(product.productOtherProperties ?? []),
  ].map((attr) => [String(attr.attrName ?? ""), String(attr.attrValue ?? "")]);
  for (const option of product.sku?.skuAttrs ?? []) {
    const name = String(option.name ?? "").trim();
    for (const value of option.values ?? []) {
      const label = String(value.name ?? "").trim();
      if (label.toLowerCase() !== name.toLowerCase()) pairs.push([name, label]);
    }
  }
  const attributes = normalizeSpecs(pairs);

  const materials = Array.from(
    new Set(
      attributes
        .filter((attr) => MATERIAL_ATTRIBUTES.test(attr.name))
        .flatMap((attr) => attr.value.split(/[,/]/))
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ).slice(0, 6);

  const ladder = product.price?.productLadderPrices ?? [];
  const inEuros = /€/.test(product.price?.currencyRule?.currencyPattern ?? "");
  const firstPrice = Number(ladder[0]?.price);
  const moq = Math.round(Number(product.moq));
  const wholesale = product.price?.formatLadderPrice
    ? `${product.price.formatLadderPrice}${product.price.unit ? ` / ${product.price.unit}` : ""}`
    : "";

  const productId = String(product.productId ?? url.match(/_(\d+)\.html/)?.[1] ?? "");

  return {
    name: shortName(subject),
    details: `Fiche publiée : ${subject}.`,
    materials,
    images,
    specs: attributes.slice(0, 60),
    ...(dimensionsFrom(attributes) ? { dimensions: dimensionsFrom(attributes) } : {}),
    source: {
      marketplace: "Alibaba",
      url,
      ...(productId ? { productId } : {}),
      subject,
      wholesale,
      ...(inEuros && Number.isFinite(firstPrice) && firstPrice > 0 ? { purchase: firstPrice } : {}),
      ...(Number.isFinite(moq) && moq > 0 ? { moq } : {}),
    },
  };
}

/** Reads "60*60*83CM" style sizes as largeur × profondeur × hauteur. */
export function dimensionsFrom(attributes: { name: string; value: string }[]): Product["dimensions"] | undefined {
  for (const attr of attributes) {
    if (!/taille|size|dimension/i.test(attr.name)) continue;
    const match = attr.value.match(/(\d+(?:[.,]\d+)?)\s*[*x×]+\s*(\d+(?:[.,]\d+)?)\s*[*x×]+\s*(\d+(?:[.,]\d+)?)\s*(cm|mm)?/i);
    if (!match) continue;
    const scale = match[4]?.toLowerCase() === "mm" ? 0.1 : 1;
    const [largeur, profondeur, hauteur] = [match[1], match[2], match[3]].map((n) => Math.round(Number(n.replace(",", ".")) * scale));
    return { largeur, hauteur, profondeur };
  }
  return undefined;
}

function shortName(subject: string) {
  const first = subject.split(/[,|]/)[0].trim();
  const name = first.length > 60 ? `${first.slice(0, 57).trimEnd()}…` : first;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export async function importAlibabaProduct(rawUrl: string, html?: string) {
  const url = checkAlibabaUrl(rawUrl);
  const page = html && html.length > 1000 ? html : await fetchAlibabaPage(url);
  return parseAlibabaPage(page, url);
}
