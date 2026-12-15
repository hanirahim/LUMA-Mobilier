import type { Product } from "./types";

const ALLOWED_HOST = /(^|\.)alibaba\.(com|co\.uk|fr|de|es|it)$/i;

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
  Accept: "text/html,application/xhtml+xml",
};

const SKIPPED_ATTRIBUTES = new Set(
  [
    "mail packing",
    "emballage postal",
    "emballage de courrier",
    "keywords",
    "mots-clés",
    "brand name",
    "nom de marque",
    "model number",
    "numéro de modèle",
    "folded",
    "pliable",
    "type",
    "general use",
    "usage général",
    "quality",
    "qualité",
  ],
);

const MATERIAL_ATTRIBUTES = /^(material|main material|matériel|matériau|matière|matière principale|matériau principal)$/i;

type DetailProduct = {
  productId?: number | string;
  subject?: string;
  moq?: number | string;
  mediaItems?: { group?: string; imageUrl?: { big?: string } }[];
  productBasicProperties?: { attrName?: string; attrValue?: string }[];
  price?: {
    formatLadderPrice?: string;
    unit?: string;
    currencyRule?: { currencyPattern?: string };
    productLadderPrices?: { price?: number; min?: number }[];
  };
};

export type AlibabaDraft = {
  name: string;
  details: string;
  materials: string[];
  images: string[];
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

export async function fetchAlibabaPage(url: string) {
  const response = await fetch(url, { headers: BROWSER_HEADERS, redirect: "follow", cache: "no-store" });
  if (!response.ok) throw new Error(`Alibaba a répondu ${response.status}.`);
  return response.text();
}

/** Reads the JSON object assigned to `window.detailData` in a product page. */
function extractDetailData(html: string): { globalData?: { product?: DetailProduct } } | null {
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

  const attributes: { name: string; value: string }[] = [];
  const seen = new Set<string>();
  for (const attr of product.productBasicProperties ?? []) {
    const name = String(attr.attrName ?? "").trim();
    const value = String(attr.attrValue ?? "").trim();
    if (!name || !value || SKIPPED_ATTRIBUTES.has(name.toLowerCase())) continue;
    const key = `${name}:${value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    attributes.push({ name, value });
  }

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
    details: [`Fiche publiée : ${subject}.`, ...attributes.map((attr) => `${attr.name} : ${attr.value}`)].join(" "),
    materials,
    images,
    source: {
      marketplace: "Alibaba",
      url,
      ...(productId ? { productId } : {}),
      subject,
      wholesale,
      ...(inEuros && Number.isFinite(firstPrice) && firstPrice > 0 ? { purchase: firstPrice } : {}),
      ...(Number.isFinite(moq) && moq > 0 ? { moq } : {}),
      ...(attributes.length ? { attributes: attributes.slice(0, 40) } : {}),
    },
  };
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
