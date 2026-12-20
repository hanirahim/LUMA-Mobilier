import { del, put } from "@vercel/blob";
import type { Model3dJob, Product } from "./types";

/**
 * Vue 360° : modèles 3D faits par l'IA de Meshy à partir des photos d'une pièce,
 * puis rangés dans le stockage Vercel Blob du site (les liens de Meshy expirent).
 * - MESHY_API_KEY : clé de l'API Meshy (offre Pro ou plus), réglée sur Vercel.
 * - BLOB_READ_WRITE_TOKEN : stockage des modèles .glb/.usdz et des vidéos .mp4.
 */
const MESHY = "https://api.meshy.ai/openapi/v2";
const MAX_VIDEO_BYTES = 4_300_000;
const BLOB_URL = /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\//;

export function model3dFeatures() {
  return { meshy: Boolean(process.env.MESHY_API_KEY), storage: Boolean(process.env.BLOB_READ_WRITE_TOKEN) };
}

export function isVideo360Url(value: unknown): value is string {
  return typeof value === "string" && BLOB_URL.test(value) && /\/videos\//.test(value);
}

function apiKey() {
  const key = process.env.MESHY_API_KEY;
  if (!key) throw new Error("La clé Meshy (MESHY_API_KEY) n'est pas encore réglée sur Vercel.");
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("Le stockage Vercel Blob n'est pas branché.");
  return key;
}

async function meshy(path: string, init?: RequestInit) {
  const response = await fetch(`${MESHY}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const reason = typeof data.message === "string" ? data.message : `erreur ${response.status}`;
    if (response.status === 401) throw new Error("Meshy refuse la clé : vérifiez MESHY_API_KEY.");
    if (response.status === 402) throw new Error("Plus assez de crédits Meshy (ou offre sans accès API).");
    if (response.status === 429) throw new Error("Meshy est occupé : réessayez dans une minute.");
    throw new Error(`Meshy : ${reason}`);
  }
  return data;
}

/** Photos sent to Meshy: 1 to 4 of the piece's own photos, the first one is the front view. */
export function pickPhotos(product: Product, wanted: unknown) {
  const own = new Set(
    [...product.images, ...product.colors.map((color) => color.image)].filter((url): url is string => typeof url === "string" && url.startsWith("https://")),
  );
  const list = Array.isArray(wanted) ? wanted.filter((url): url is string => typeof url === "string" && own.has(url)) : [];
  const photos = Array.from(new Set(list.length ? list : [...own].slice(0, 1))).slice(0, 4);
  if (!photos.length) throw new Error("Choisissez au moins une photo de la pièce.");
  return photos;
}

/** Starts the AI model (about 30 Meshy credits) and returns the job to keep on the piece. */
export async function startModel3d(images: string[]): Promise<Model3dJob> {
  const task = await meshy("/multi-image-to-3d", {
    method: "POST",
    body: JSON.stringify({
      image_urls: images,
      ai_model: "latest",
      should_texture: true,
      texture_model: "meshy-7",
      enable_pbr: true,
      target_formats: ["glb", "usdz"],
      should_remesh: true,
      target_polycount: 60000,
      auto_size: true,
      origin_at: "bottom",
    }),
  });
  const taskId = String(task.id ?? task.result ?? "");
  if (!taskId) throw new Error("Meshy n'a pas renvoyé de tâche.");
  return { taskId, status: "PENDING", progress: 0, images, startedAt: new Date().toISOString() };
}

type MeshyTask = {
  status?: Model3dJob["status"];
  progress?: number;
  task_error?: { message?: string } | null;
  output?: { model_urls?: Record<string, string | undefined> } | null;
  model_urls?: Record<string, string | undefined>;
};

async function store(url: string, name: string, contentType: string) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Le modèle 3D n'a pas pu être téléchargé depuis Meshy.");
  const blob = await put(name, Buffer.from(await response.arrayBuffer()), { access: "public", contentType, addRandomSuffix: true });
  return blob.url;
}

/** Reads the job at Meshy; once done, copies the .glb and .usdz into our store. */
export async function followModel3d(product: Product): Promise<{ job?: Model3dJob; model3d?: Product["model3d"] }> {
  const job = product.model3dJob;
  if (!job) return {};
  const task = (await meshy(`/tasks/${encodeURIComponent(job.taskId)}`)) as MeshyTask;
  const status = task.status ?? job.status;
  if (status === "FAILED" || status === "CANCELED") {
    return { job: { ...job, status, progress: 0, error: task.task_error?.message || "Meshy n'a pas réussi ce modèle. Essayez avec d'autres photos." } };
  }
  if (status !== "SUCCEEDED") return { job: { ...job, status, progress: Math.round(Number(task.progress) || 0) } };
  const urls = task.output?.model_urls ?? task.model_urls ?? {};
  if (!urls.glb) return { job: { ...job, status: "FAILED", progress: 0, error: "Meshy n'a pas fourni de fichier .glb." } };
  const glb = await store(urls.glb, `modeles/${product.id}.glb`, "model/gltf-binary");
  const usdz = urls.usdz ? await store(urls.usdz, `modeles/${product.id}.usdz`, "model/vnd.usdz+zip") : undefined;
  await forget(product.model3d?.glb, product.model3d?.usdz);
  return { model3d: { glb, ...(usdz ? { usdz } : {}) } };
}

/** Saves the MP4 made in the atelier from the 3D model. */
export async function storeVideo360(product: Product, bytes: Buffer, contentType: string) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("Le stockage Vercel Blob n'est pas branché.");
  if (!/^video\/(mp4|webm)$/.test(contentType)) throw new Error("La vidéo doit être au format MP4.");
  if (!bytes.length) throw new Error("La vidéo est vide.");
  if (bytes.length > MAX_VIDEO_BYTES) throw new Error("La vidéo est trop lourde (4 Mo au maximum).");
  const extension = contentType === "video/webm" ? "webm" : "mp4";
  const blob = await put(`videos/${product.id}-360.${extension}`, bytes, { access: "public", contentType, addRandomSuffix: true });
  await forget(product.video360?.url);
  return { url: blob.url, createdAt: new Date().toISOString() };
}

/** Removes files of ours that a new version replaces (best effort). */
export async function forget(...urls: (string | undefined)[]) {
  const ours = urls.filter((url): url is string => typeof url === "string" && BLOB_URL.test(url));
  if (!ours.length) return;
  await del(ours).catch(() => undefined);
}
