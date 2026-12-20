"use client";

/**
 * Free 3D model from photos with TRELLIS (Microsoft, MIT licence), run on Hugging Face's free GPUs
 * through the public Space trellis-community/TRELLIS. Called from the atelier in the browser, so the free
 * daily GPU time is the atelier's own. Each model books 2 minutes of GPU time (about 30 s used): about 1 model
 * a day without an account, 2 with a free Hugging Face token, about 20 with Hugging Face PRO.
 */
export const TRELLIS_SPACE = "https://trellis-community-trellis.hf.space";

type FileData = { path: string; url?: string; orig_name?: string; meta: { _type: "gradio.FileData" } };
type Dependency = { id: number; api_name: string | null };
type Message = { msg: string; event_id?: string; success?: boolean; output?: { data?: unknown[]; error?: string | null }; rank?: number; queue_size?: number };

export type TrellisStep = "envoi" | "file" | "calcul" | "telechargement";

function friendly(error: string | null | undefined) {
  const text = error ?? "";
  if (/quota|exceeded|GPU limit/i.test(text)) {
    return "Le temps de calcul gratuit du jour est épuisé. Réessayez demain, ou ajoutez un jeton Hugging Face gratuit pour en avoir plus.";
  }
  if (/sleep|building|starting|paused/i.test(text)) return "Le service TRELLIS se réveille : réessayez dans une minute.";
  return text ? `TRELLIS : ${text}` : "TRELLIS n'a pas pu créer ce modèle. Essayez avec une autre photo.";
}

export async function generateTrellisModel(
  photos: Blob[],
  options: { token?: string; onStep?: (step: TrellisStep, detail?: string) => void } = {},
): Promise<Blob> {
  if (!photos.length) throw new Error("Choisissez au moins une photo.");
  const auth: Record<string, string> = options.token ? { Authorization: `Bearer ${options.token}` } : {};
  const config = await fetch(`${TRELLIS_SPACE}/config`, { headers: auth, cache: "no-store" })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .catch(() => {
      throw new Error("Le service TRELLIS ne répond pas pour le moment. Réessayez dans quelques minutes.");
    });
  const fn = (name: string) => {
    const dependency = (config.dependencies as Dependency[]).find((item) => item.api_name === name);
    if (!dependency) throw new Error(`Le service TRELLIS a changé (« ${name} » introuvable).`);
    return dependency.id;
  };
  const session = Math.random().toString(36).slice(2, 13);

  async function run(name: string, data: unknown[]) {
    const join = await fetch(`${TRELLIS_SPACE}/gradio_api/queue/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify({ data, fn_index: fn(name), session_hash: session, trigger_id: null, event_data: null }),
    });
    const joined = (await join.json().catch(() => ({}))) as { event_id?: string; detail?: string };
    if (!join.ok || !joined.event_id) throw new Error(friendly(joined.detail));
    const stream = await fetch(`${TRELLIS_SPACE}/gradio_api/queue/data?session_hash=${session}`, { headers: auth });
    if (!stream.ok || !stream.body) throw new Error(friendly(null));
    const reader = stream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";
      for (const part of parts) {
        if (!part.startsWith("data:")) continue;
        const message = JSON.parse(part.slice(5)) as Message;
        if (message.event_id && message.event_id !== joined.event_id) continue;
        if (message.msg === "estimation" && name === "generate_and_extract_glb") {
          options.onStep?.("file", message.rank ? `${message.rank} avant vous` : undefined);
        }
        if (message.msg === "process_starts" && name === "generate_and_extract_glb") options.onStep?.("calcul");
        if (message.msg === "process_completed") {
          await reader.cancel().catch(() => undefined);
          if (!message.success) throw new Error(friendly(message.output?.error));
          return message.output?.data ?? [];
        }
      }
    }
    throw new Error(friendly(null));
  }

  options.onStep?.("envoi");
  const form = new FormData();
  photos.forEach((photo, index) => form.append("files", photo, `photo-${index + 1}.${photo.type.split("/")[1] || "jpg"}`));
  const uploaded = await fetch(`${TRELLIS_SPACE}/gradio_api/upload`, { method: "POST", headers: auth, body: form })
    .then((response) => (response.ok ? (response.json() as Promise<string[]>) : Promise.reject()))
    .catch(() => {
      throw new Error("Les photos n'ont pas pu être envoyées à TRELLIS.");
    });
  const files: FileData[] = uploaded.map((path, index) => ({ path, orig_name: `photo-${index + 1}`, meta: { _type: "gradio.FileData" } }));

  await run("start_session", []);
  // TRELLIS cuts the piece out of its background before modelling it.
  let output: unknown[];
  if (files.length === 1) {
    const [prepared] = (await run("preprocess_image", [files[0]])) as FileData[];
    output = await run("generate_and_extract_glb", [prepared, [], false, 0, 7.5, 12, 3, 12, "stochastic", 0.95, 1024]);
  } else {
    const [gallery] = (await run("preprocess_images", [files.map((image) => ({ image, caption: null }))])) as [unknown[]];
    output = await run("generate_and_extract_glb", [null, gallery, true, 0, 7.5, 12, 3, 12, "stochastic", 0.95, 1024]);
  }
  const glb = output.find((item): item is FileData => typeof item === "object" && item !== null && /\.glb$/i.test((item as FileData).path ?? ""));
  if (!glb) throw new Error("TRELLIS n'a pas renvoyé de modèle .glb.");
  options.onStep?.("telechargement");
  const url = glb.url ?? `${TRELLIS_SPACE}/gradio_api/file=${glb.path}`;
  const file = await fetch(url, { headers: auth });
  if (!file.ok) throw new Error("Le modèle 3D n'a pas pu être téléchargé depuis TRELLIS.");
  return new Blob([await file.arrayBuffer()], { type: "model/gltf-binary" });
}
