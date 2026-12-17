import type { Product } from "./types";

type Dimensions = Product["dimensions"];

const NUM = String.raw`(\d+(?:[.,]\d+)?)`;
const UNIT = String.raw`\s*(cm|mm|m(?![a-z])|in(?:ch(?:es)?)?(?![a-z])|pouces?|''|"|′′|″)?`;
const SEP = String.raw`\s*[*x×X]\s*`;

function toCm(value: string, unit: string | undefined, fallback: string | undefined) {
  const n = Number(value.replace(",", "."));
  const u = (unit || fallback || "").toLowerCase();
  if (u === "mm" || (!u && n > 500)) return n / 10;
  if (u === "m") return n * 100;
  if (/^(in|pouce|''|"|′′|″)/.test(u)) return n * 2.54;
  return n;
}

function plausible(dims: Dimensions) {
  const values = [dims.largeur, dims.profondeur, dims.hauteur].filter((n) => n > 0);
  return values.length >= 2 && values.every((n) => n >= 20 && n <= 500);
}

function round(dims: Dimensions): Dimensions {
  return { largeur: Math.round(dims.largeur), profondeur: Math.round(dims.profondeur), hauteur: Math.round(dims.hauteur) };
}

/** Sizes written with letters: "L.176-H.114-D.208", "W430*D92*H95", "78''W x 90''L x 48''H". */
function labelled(option: string): Dimensions | undefined {
  const found: Record<string, number> = {};
  const before = new RegExp(String.raw`(?<![a-z])([LWDHP])\s*[.:]?\s*${NUM}${UNIT}`, "gi");
  const after = new RegExp(String.raw`${NUM}${UNIT}\s*([LWDHP])(?![a-z])`, "gi");
  for (const m of option.matchAll(before)) found[m[1].toUpperCase()] ??= toCm(m[2], m[3], undefined);
  if (Object.keys(found).length < 2) {
    for (const key of Object.keys(found)) delete found[key];
    for (const m of option.matchAll(after)) found[m[3].toUpperCase()] ??= toCm(m[1], m[2], undefined);
  }
  if (Object.keys(found).length < 2) return undefined;
  // "W x L" on beds: W is the width, L the length; elsewhere L is the width and P/D the depth.
  const hasWidth = found.W !== undefined;
  const largeur = (hasWidth ? found.W : found.L) ?? 0;
  const profondeur = (hasWidth ? found.L ?? found.D ?? found.P : found.D ?? found.P) ?? 0;
  const dims = round({ largeur, profondeur, hauteur: found.H ?? 0 });
  return plausible(dims) ? dims : undefined;
}

/** Sizes written as "60*60*83CM", "180cm*200cm*24cm", "1800mm*2000mm", "1.8m*2.0m". */
function numeric(option: string): Dimensions | undefined {
  const re = new RegExp(`${NUM}${UNIT}${SEP}${NUM}${UNIT}(?:${SEP}${NUM}${UNIT})?`, "gi");
  const groups = [...option.matchAll(re)].map((m) => {
    const unit = m[6] || m[4] || m[2];
    const values = [toCm(m[1], m[2], unit), toCm(m[3], m[4], unit)];
    if (m[5]) values.push(toCm(m[5], m[6], unit));
    return { metric: !/^(in|pouce|''|"|′′|″)/i.test(unit ?? "cm"), values };
  });
  // A size given twice ("80*60*12inch/203*152*30cm") keeps the metric one.
  const ordered = [...groups.filter((g) => g.metric), ...groups.filter((g) => !g.metric)];
  for (const { values } of ordered) {
    const dims = round({ largeur: values[0], profondeur: values[1], hauteur: values[2] ?? 0 });
    if (plausible(dims)) return dims;
  }
  return undefined;
}

/** Reads a size written on a supplier sheet as largeur × profondeur × hauteur in cm. */
export function parseSize(value: string): Dimensions | undefined {
  if (!/\d/.test(value)) return undefined;
  const options = value.split(/\s+\/\s+|;|\n/).map((part) => part.trim()).filter(Boolean);
  for (const option of options) {
    const dims = numeric(option) ?? labelled(option);
    if (dims) return dims;
  }
  return undefined;
}

export function dimensionsFrom(attributes: { name: string; value: string }[]): Dimensions | undefined {
  for (const attr of attributes) {
    if (!/taille|size|dimension|couchage/i.test(attr.name)) continue;
    const dims = parseSize(attr.value);
    if (dims) return dims;
  }
  return undefined;
}

export function hasDimensions(dims: Dimensions | undefined): dims is Dimensions {
  return Boolean(dims && (dims.largeur || dims.hauteur || dims.profondeur));
}

/** Dimensions to show: the ones entered, or else the ones read from the size on the sheet. */
export function productDimensions(product: Pick<Product, "dimensions" | "specs" | "category">): Dimensions | undefined {
  if (hasDimensions(product.dimensions)) return product.dimensions;
  const dims = dimensionsFrom(product.specs ?? []);
  // A bed or a mattress is wider than it is long only by a reading mistake: 203 × 152 is 152 × 203.
  if (dims && (product.category === "lits" || product.category === "matelas") && dims.largeur > dims.profondeur && dims.profondeur) {
    return { ...dims, largeur: dims.profondeur, profondeur: dims.largeur };
  }
  return dims;
}

/** Text from the supplier's sheet ("Fiche publiée : <title>") is for the atelier, not for clients. */
export function publicDetails(details: string | undefined) {
  const text = (details ?? "").trim();
  return /^fiche publiée\s*:/i.test(text) ? "" : text;
}

/** A size spec with no figure ("standard", "OEM", "Full Size") tells the client nothing. */
export function isUsefulSpec(spec: { name: string; value: string }) {
  if (/^(tailles?|sizes?)\b/i.test(spec.name.trim())) return /\d/.test(spec.value);
  return Boolean(spec.value.trim());
}
