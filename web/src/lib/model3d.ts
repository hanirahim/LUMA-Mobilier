import { del } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

/**
 * Vue 360° : the 3D model (.glb) of a piece and its turntable video (.mp4) live in the site's Vercel Blob store.
 * The atelier makes them in the browser (free TRELLIS model on Hugging Face, or a .glb made elsewhere)
 * and sends the files straight to the store, so their size is not limited by the server.
 * - BLOB_READ_WRITE_TOKEN : stockage Vercel Blob du site.
 */
const BLOB_URL = /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\//;
const MAX_MODEL_BYTES = 60_000_000;
const MAX_VIDEO_BYTES = 30_000_000;

export function model3dFeatures() {
  return { storage: Boolean(process.env.BLOB_READ_WRITE_TOKEN) };
}

export function isModelUrl(value: unknown): value is string {
  return typeof value === "string" && BLOB_URL.test(value) && /\/modeles\/[^?]+\.glb(\?|$)/.test(value);
}

export function isVideo360Url(value: unknown): value is string {
  return typeof value === "string" && BLOB_URL.test(value) && /\/videos\/[^?]+\.mp4(\?|$)/.test(value);
}

/** Gives the atelier a short-lived permission to send one model or video to the store. */
export async function allowAtelierUpload(body: HandleUploadBody, request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("Le stockage Vercel Blob n'est pas branché.");
  return handleUpload({
    body,
    request,
    onBeforeGenerateToken: async (pathname) => {
      if (/^modeles\/[a-z0-9_-]+\.glb$/i.test(pathname)) {
        return { allowedContentTypes: ["model/gltf-binary", "application/octet-stream"], maximumSizeInBytes: MAX_MODEL_BYTES, addRandomSuffix: true };
      }
      if (/^videos\/[a-z0-9_-]+\.mp4$/i.test(pathname)) {
        return { allowedContentTypes: ["video/mp4"], maximumSizeInBytes: MAX_VIDEO_BYTES, addRandomSuffix: true };
      }
      throw new Error("Seuls les modèles .glb et les vidéos .mp4 de l'atelier sont acceptés.");
    },
  });
}

/** Removes files of ours that a new version replaces (best effort). */
export async function forget(...urls: (string | undefined)[]) {
  const ours = urls.filter((url): url is string => typeof url === "string" && BLOB_URL.test(url));
  if (!ours.length) return;
  await del(ours).catch(() => undefined);
}
