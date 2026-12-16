import crypto from "crypto";
import type { AlibabaConnection, Database } from "./types";

/**
 * Alibaba.com Open Platform (openapi.alibaba.com): every API is named by its path on the
 * REST gateway and signed with HMAC-SHA256 (path, then each parameter sorted by name, key then value).
 * The app is identified by ALIBABA_APP_KEY / ALIBABA_APP_SECRET; the buyer account (LUMA's Alibaba
 * account) is connected once from the atelier and its tokens are kept in the atelier's settings.
 */
const GATEWAY = "https://openapi-api.alibaba.com/rest";
const AUTHORIZE_URL = "https://openapi-auth.alibaba.com/oauth/authorize";

export function alibabaKeys() {
  return { appKey: process.env.ALIBABA_APP_KEY ?? "", appSecret: process.env.ALIBABA_APP_SECRET ?? "" };
}

/** The buyer's access token: the connection made in the atelier, else ALIBABA_ACCESS_TOKEN. */
export function accessTokenOf(db?: Pick<Database, "settings">) {
  const connection = db?.settings?.alibaba;
  if (connection?.accessToken && (!connection.expiresAt || connection.expiresAt > Date.now())) return connection.accessToken;
  return process.env.ALIBABA_ACCESS_TOKEN ?? process.env.ALIBABA_SESSION ?? "";
}

export function alibabaStatus(db?: Pick<Database, "settings">) {
  const { appKey, appSecret } = alibabaKeys();
  const connection = db?.settings?.alibaba;
  return {
    configured: Boolean(appKey && appSecret),
    authorized: Boolean(accessTokenOf(db)),
    ...(connection?.account ? { account: connection.account } : {}),
    ...(connection?.expiresAt ? { expiresAt: connection.expiresAt } : {}),
  };
}

function paramText(value: unknown) {
  return value !== null && typeof value === "object" ? JSON.stringify(value) : String(value);
}

export function signAlibaba(path: string, params: Record<string, string>, secret: string) {
  const base =
    path +
    Object.keys(params)
      .filter((key) => key !== "sign" && params[key] !== "")
      .sort()
      .map((key) => key + params[key])
      .join("");
  return crypto.createHmac("sha256", secret).update(base, "utf8").digest("hex").toUpperCase();
}

type Answer = {
  code?: string | number;
  message?: string;
  request_id?: string;
  result?: { result_code?: string | number; result_msg?: string; result_data?: unknown } & Record<string, unknown>;
} & Record<string, unknown>;

/** One signed call to the Alibaba.com Open Platform. Objects are sent as JSON text. */
/** Some APIs only accept GET (the product ones), others POST: the method that worked is remembered per path. */
const methodOf = new Map<string, "GET" | "POST">();

async function sendAlibaba(path: string, params: Record<string, string>, method: "GET" | "POST") {
  const { appKey, appSecret } = alibabaKeys();
  const signed = { ...params, app_key: appKey, timestamp: String(Date.now()), sign_method: "sha256" };
  const query = new URLSearchParams({ ...signed, sign: signAlibaba(path, signed, appSecret) });
  const response =
    method === "GET"
      ? await fetch(`${GATEWAY}${path}?${query}`, { method: "GET", cache: "no-store" })
      : await fetch(`${GATEWAY}${path}`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
          body: query,
          cache: "no-store",
        });
  const data = (await response.json().catch(() => ({}))) as Answer;
  return { response, data };
}

export async function alibabaCall(path: string, fields: Record<string, unknown>, accessToken = ""): Promise<Answer> {
  const { appKey, appSecret } = alibabaKeys();
  if (!appKey || !appSecret) throw new Error("Renseignez ALIBABA_APP_KEY et ALIBABA_APP_SECRET sur Vercel.");
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && value !== null && value !== "") params[key] = paramText(value);
  }
  if (accessToken) params.access_token = accessToken;
  const first = methodOf.get(path) ?? "POST";
  let { response, data } = await sendAlibaba(path, params, first);
  if (String(data.code) === "UnsupportedHTTPMethod") {
    const other = first === "POST" ? "GET" : "POST";
    ({ response, data } = await sendAlibaba(path, params, other));
    if (String(data.code) !== "UnsupportedHTTPMethod") methodOf.set(path, other);
  }
  if (!response.ok && data.code === undefined) throw new Error(`Alibaba a répondu ${response.status}${data.message ? ` : ${data.message}` : ""}.`);
  if (data.code !== undefined && String(data.code) !== "0") {
    throw new Error(`Alibaba a refusé l'appel (${data.code}${data.message ? ` : ${data.message}` : ""}).`);
  }
  const result = data.result;
  if (result && result.result_code !== undefined && !["200", "00", "0"].includes(String(result.result_code))) {
    throw new Error(`Alibaba a refusé l'appel (${result.result_code}${result.result_msg ? ` : ${result.result_msg}` : ""}).`);
  }
  return data;
}

export async function getAlibabaProduct(productId: string, accessToken = "") {
  const id = productId.trim();
  if (!id) throw new Error("Indiquez l'identifiant produit Alibaba.");
  return alibabaCall("/eco/buyer/product/description", { query_req: { product_id: id, country: "FR", currency: "USD" } }, accessToken);
}

export type AlibabaSearchHit = { productId: string; title: string; price: string; url: string; image: string; images: string[] };

/** Keyword search on Alibaba.com (/eco/buyer/product/search), one page of at most 50 products. */
export async function searchAlibabaProducts(
  options: { keyword: string; page?: number; size?: number; shipToCountry?: string; currency?: string; language?: string },
  accessToken = "",
) {
  const keyword = options.keyword.trim();
  if (!keyword) throw new Error("Indiquez un mot-clé.");
  const size = Math.min(50, Math.max(1, Math.round(options.size || 20)));
  const index = Math.max(1, Math.round(options.page || 1));
  const answer = await alibabaCall(
    "/eco/buyer/product/search",
    {
      param0: {
        keyword,
        size,
        index,
        shipToCountry: options.shipToCountry ?? "FR",
        currency: options.currency ?? "USD",
        language: options.language ?? "en",
      },
    },
    accessToken,
  );
  const result = (answer.result ?? {}) as { code?: string; message?: string; data?: Record<string, unknown> };
  if (result.code !== undefined && String(result.code) !== "200") {
    throw new Error(`Alibaba a refusé la recherche (${result.code}${result.message ? ` : ${result.message}` : ""}).`);
  }
  const data = (result.data ?? {}) as {
    pagination?: { current?: string; page_count?: string; page_size?: string; total_product_count?: string };
    products?: { product_id?: number | string; title?: string; price?: string; permalink?: string; image?: { main_image?: string; multi_image?: string[] } }[];
  };
  const products: AlibabaSearchHit[] = (data.products ?? []).map((product) => ({
    productId: String(product.product_id ?? ""),
    title: String(product.title ?? ""),
    price: String(product.price ?? ""),
    url: String(product.permalink ?? (product.product_id ? `https://www.alibaba.com/product-detail/x_${product.product_id}.html` : "")),
    image: String(product.image?.main_image ?? ""),
    images: product.image?.multi_image ?? [],
  }));
  return {
    keyword,
    page: Number(data.pagination?.current ?? index),
    pageCount: Number(data.pagination?.page_count ?? 0),
    total: Number(data.pagination?.total_product_count ?? products.length),
    products,
  };
}

/** The page where LUMA's Alibaba account authorizes the app; Alibaba then calls back /api/alibaba/callback. */
export function alibabaAuthorizeUrl(redirectUri: string, state: string) {
  const { appKey } = alibabaKeys();
  if (!appKey) throw new Error("Renseignez ALIBABA_APP_KEY sur Vercel.");
  return `${AUTHORIZE_URL}?${new URLSearchParams({ response_type: "code", force_auth: "true", redirect_uri: redirectUri, client_id: appKey, state })}`;
}

function connectionOf(data: Record<string, unknown>, previous?: AlibabaConnection): AlibabaConnection {
  const now = Date.now();
  const number = (value: unknown) => (value === undefined || value === null || value === "" ? undefined : Number(value));
  const accessToken = String(data.access_token ?? "");
  if (!accessToken) throw new Error("Alibaba n'a pas renvoyé de jeton d'accès.");
  const expiresIn = number(data.expires_in);
  const refreshIn = number(data.refresh_expires_in);
  return {
    accessToken,
    refreshToken: String(data.refresh_token ?? previous?.refreshToken ?? ""),
    expiresAt: number(data.expire_time) ?? (expiresIn !== undefined ? now + expiresIn * 1000 : undefined),
    refreshExpiresAt: number(data.refresh_token_valid_time) ?? (refreshIn ? now + refreshIn * 1000 : previous?.refreshExpiresAt),
    account: String(data.account ?? previous?.account ?? ""),
    connectedAt: previous?.connectedAt ?? new Date().toISOString(),
  };
}

/** Exchanges the code Alibaba sent back for the buyer's tokens. */
export async function createAlibabaTokens(code: string) {
  return connectionOf(await alibabaCall("/auth/token/create", { code }));
}

/** Renews the access token a little before it ends. */
export async function refreshAlibabaTokens(connection: AlibabaConnection) {
  if (!connection.refreshToken) throw new Error("Pas de jeton de renouvellement : reconnectez le compte Alibaba.");
  return connectionOf(await alibabaCall("/auth/token/refresh", { refresh_token: connection.refreshToken }), connection);
}

export function needsRefresh(connection?: AlibabaConnection) {
  return Boolean(connection?.refreshToken && connection.expiresAt && connection.expiresAt - Date.now() < 24 * 3600 * 1000);
}
