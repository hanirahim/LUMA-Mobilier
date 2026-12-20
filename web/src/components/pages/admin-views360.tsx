"use client";

import { upload } from "@vercel/blob/client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Model360 } from "@/components/model-360";
import { Photo } from "@/components/product-card";
import { useStore } from "@/components/store";
import { categoryLabel, formatDateTime } from "@/lib/format";
import { generateTrellisModel, type TrellisStep } from "@/lib/trellis";
import { renderTurntable } from "@/lib/turntable";
import type { Product } from "@/lib/types";

const TOKEN_KEY = "luma-hf-token";

const stepLabel: Record<TrellisStep, string> = {
  envoi: "Envoi des photos…",
  file: "En file d’attente…",
  calcul: "Création du modèle (≈ 30 s)…",
  telechargement: "Récupération du modèle…",
};

/** Same-origin copy of a photo (through the site's image service), so the browser may send it on. */
async function photoBlob(src: string) {
  const url = src.startsWith("/") ? src : `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Une photo de la pièce n'a pas pu être lue.");
  return response.blob();
}

/** Atelier > Vues 360° : modèle 3D gratuit de chaque pièce (TRELLIS), sa vidéo qui tourne et la vue 360° des fiches. */
export function AdminViews360() {
  const { adminData, adminFetch, refreshAdmin } = useStore();
  const [storage, setStorage] = useState<boolean | null>(null);
  const [token, setToken] = useState(() => (typeof window === "undefined" ? "" : (localStorage.getItem(TOKEN_KEY) ?? "")));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<{ id: string; label: string } | null>(null);
  const [queue, setQueue] = useState<"modeles" | "videos" | null>(null);
  const [photos, setPhotos] = useState<Record<string, string[]>>({});

  useEffect(() => {
    adminFetch("/api/admin/model3d", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { storage?: boolean }) => setStorage(Boolean(data.storage)))
      .catch(() => setStorage(false));
  }, [adminFetch]);

  const save = useCallback(
    async (product: Product, what: "model3d" | "video", payload: Record<string, string>) => {
      const response = await adminFetch(`/api/admin/products/${product.id}/${what}`, { method: "POST", body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error ?? "L'enregistrement n'a pas abouti.");
    },
    [adminFetch],
  );

  async function store(file: Blob, pathname: string, contentType: string) {
    const blob = await upload(pathname, file, { access: "public", handleUploadUrl: "/api/admin/upload", contentType });
    return blob.url;
  }

  async function saveModel(product: Product, glb: Blob) {
    setBusy({ id: product.id, label: "Enregistrement du modèle…" });
    const url = await store(glb, `modeles/${product.id}.glb`, "model/gltf-binary");
    await save(product, "model3d", { glb: url });
  }

  /** Returns false when the day's free GPU time is used up, to stop a batch. */
  async function createModel(product: Product) {
    setError("");
    try {
      const chosen = photos[product.id] ?? [product.images[0]];
      setBusy({ id: product.id, label: stepLabel.envoi });
      const blobs = await Promise.all(chosen.map(photoBlob));
      const glb = await generateTrellisModel(blobs, {
        token: token || undefined,
        onStep: (step, detail) => setBusy({ id: product.id, label: detail ? `${stepLabel[step]} ${detail}` : stepLabel[step] }),
      });
      await saveModel(product, glb);
      await refreshAdmin();
      return true;
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "échec";
      setError(`${product.name} : ${message}`);
      return !/épuisé/.test(message);
    } finally {
      setBusy(null);
    }
  }

  async function importModel(product: Product, file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      if (!/\.glb$/i.test(file.name)) throw new Error("Choisissez un fichier .glb.");
      await saveModel(product, file);
      await refreshAdmin();
    } catch (reason) {
      setError(`${product.name} : ${reason instanceof Error ? reason.message : "échec"}`);
    } finally {
      setBusy(null);
    }
  }

  async function film(product: Product) {
    if (!product.model3d?.glb) return;
    setError("");
    try {
      const video = await renderTurntable(product.model3d.glb, (share) => setBusy({ id: product.id, label: `Vidéo… ${Math.round(share * 100)} %` }));
      setBusy({ id: product.id, label: "Enregistrement de la vidéo…" });
      const url = await store(video, `videos/${product.id}-360.mp4`, "video/mp4");
      await save(product, "video", { url });
      await refreshAdmin();
    } catch (reason) {
      setError(`${product.name} : ${reason instanceof Error ? reason.message : "la vidéo a échoué"}`);
    } finally {
      setBusy(null);
    }
  }

  async function remove(product: Product) {
    setError("");
    setBusy({ id: product.id, label: "Suppression…" });
    try {
      const response = await adminFetch(`/api/admin/products/${product.id}/model3d`, { method: "DELETE" });
      if (!response.ok) throw new Error((await response.json().catch(() => ({})))?.error ?? "échec");
      await refreshAdmin();
    } catch (reason) {
      setError(`${product.name} : ${reason instanceof Error ? reason.message : "échec"}`);
    } finally {
      setBusy(null);
    }
  }

  const products = adminData?.products ?? [];
  const withoutModel = products.filter((product) => !product.model3d?.glb);
  const withoutVideo = products.filter((product) => product.model3d?.glb && !product.video360);

  async function runQueue(kind: "modeles" | "videos") {
    setQueue(kind);
    for (const product of kind === "modeles" ? withoutModel : withoutVideo) {
      if (kind === "videos") await film(product);
      else if (!(await createModel(product))) break;
    }
    setQueue(null);
  }

  function togglePhoto(product: Product, src: string) {
    setPhotos((current) => {
      const chosen = current[product.id] ?? [product.images[0]];
      const next = chosen.includes(src) ? chosen.filter((item) => item !== src) : [...chosen, src].slice(0, 4);
      return { ...current, [product.id]: next };
    });
  }

  if (!adminData) return null;

  const ready = products.length - withoutModel.length;
  const videos = products.filter((product) => product.video360).length;
  const working = Boolean(busy || queue);

  return (
    <div>
      <h1 className="font-serif text-5xl">Vues 360°</h1>
      <p className="mt-3 max-w-3xl text-sm font-light text-ink/65">
        Pour chaque pièce, l’IA gratuite TRELLIS (Microsoft, sur Hugging Face) crée un modèle 3D à partir d’une photo, en 30 secondes environ. Le modèle sert à la vue 360° de la fiche, que le client tourne au doigt, et à « Voir chez moi » en réalité augmentée, à la taille réelle de la pièce.
        « Faire la vidéo » filme ensuite la pièce qui fait un tour complet (MP4, 8 s), affichée sur la fiche et à télécharger pour les réseaux. Vous pouvez aussi importer un modèle .glb fait ailleurs.
      </p>
      <p className="mt-3 max-w-3xl text-sm font-light text-ink/65">
        Le calcul gratuit est limité chaque jour : environ 1 modèle sans compte, 2 avec un jeton Hugging Face gratuit (huggingface.co, Settings, Access Tokens, type « Read »), une vingtaine avec l’offre Hugging Face PRO. Le jeton reste dans ce navigateur. Quand le quota du jour est atteint, « Créer les modèles manquants » s’arrête et reprend le lendemain là où il s’était arrêté.
      </p>
      <label className="mt-4 flex max-w-xl items-center gap-3 text-sm">
        <span className="shrink-0 text-ink/65">Jeton Hugging Face (facultatif)</span>
        <input
          type="password"
          value={token}
          onChange={(event) => {
            setToken(event.target.value.trim());
            localStorage.setItem(TOKEN_KEY, event.target.value.trim());
          }}
          placeholder="hf_…"
          className="w-full rounded-full border border-ink/15 bg-white px-4 py-2"
          autoComplete="off"
        />
      </label>

      {storage === false ? <p className="mt-4 rounded-2xl bg-[#fbeee0] p-4 text-sm">Le stockage Vercel Blob n’est pas branché : les modèles et vidéos ne peuvent pas être enregistrés.</p> : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Pièces" value={products.length} />
        <Stat label="Modèles 3D prêts" value={ready} />
        <Stat label="Vidéos 360°" value={videos} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" disabled={working || !withoutModel.length} onClick={() => void runQueue("modeles")} className="rounded-full bg-ink px-5 py-2.5 text-sm text-ivory disabled:opacity-40">
          {queue === "modeles" ? "Modèles en cours…" : withoutModel.length === 1 ? "Créer le modèle manquant" : `Créer les ${withoutModel.length} modèles manquants`}
        </button>
        <button type="button" disabled={working || !withoutVideo.length} onClick={() => void runQueue("videos")} className="rounded-full border border-ink px-5 py-2.5 text-sm disabled:opacity-40">
          {queue === "videos" ? "Vidéos en cours…" : withoutVideo.length === 1 ? "Faire la vidéo manquante" : `Faire les ${withoutVideo.length} vidéos manquantes`}
        </button>
      </div>
      {queue ? <p className="mt-3 text-sm text-ink/60">Gardez cet onglet ouvert pendant le travail.</p> : null}

      {error ? <p className="mt-5 text-sm text-red-700">{error}</p> : null}

      <div className="mt-8 space-y-4">
        {products.map((product) => {
          const chosen = photos[product.id] ?? [product.images[0]];
          const mine = busy?.id === product.id;
          return (
            <section key={product.id} className="rounded-[1.5rem] bg-white p-5 ring-1 ring-ink/[0.06]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/50">{categoryLabel[product.category]}</p>
                  <h2 className="mt-1 font-serif text-2xl">
                    <Link href={`/produit/${product.slug}`} className="hover:underline">{product.name}</Link>
                  </h2>
                  <p className="mt-1 text-sm text-ink/65">
                    {mine ? busy.label : product.model3d?.glb ? "Modèle 3D prêt" : "Pas encore de modèle 3D"}
                    {!mine && product.video360 ? ` · vidéo du ${formatDateTime(product.video360.createdAt)}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={working} onClick={() => void createModel(product)} className={`rounded-full px-4 py-2 text-sm disabled:opacity-40 ${product.model3d?.glb ? "border border-ink/20" : "bg-ink text-ivory"}`}>
                    {product.model3d?.glb ? "Refaire le modèle" : "Créer le modèle 3D"}
                  </button>
                  <label className={`cursor-pointer rounded-full border border-ink/20 px-4 py-2 text-sm ${working ? "pointer-events-none opacity-40" : ""}`}>
                    Importer un .glb
                    <input type="file" accept=".glb,model/gltf-binary" className="sr-only" disabled={working} onChange={(event) => void importModel(product, event.target.files?.[0])} />
                  </label>
                  {product.model3d?.glb ? (
                    <>
                      <button type="button" disabled={working} onClick={() => void film(product)} className="rounded-full bg-ink px-4 py-2 text-sm text-ivory disabled:opacity-40">
                        {product.video360 ? "Refaire la vidéo" : "Faire la vidéo"}
                      </button>
                      {product.video360 ? (
                        <a href={product.video360.url} download={`${product.slug}-360.mp4`} target="_blank" rel="noreferrer" className="rounded-full border border-ink/20 px-4 py-2 text-sm">
                          Télécharger la vidéo
                        </a>
                      ) : null}
                      <button type="button" disabled={working} onClick={() => void remove(product)} className="rounded-full border border-ink/20 px-4 py-2 text-sm disabled:opacity-40">
                        Supprimer
                      </button>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs text-ink/55">Photo(s) pour l’IA ({chosen.length}/4) : une seule photo de la pièce entière, de trois quarts, sur fond uni donne le meilleur résultat. Avec plusieurs, l’ordre des clics compte.</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.images.map((src, index) => {
                    const rank = chosen.indexOf(src);
                    return (
                      <button
                        key={`${index}-${src}`}
                        type="button"
                        onClick={() => togglePhoto(product, src)}
                        className={`relative w-16 overflow-hidden rounded-xl ring-2 ${rank >= 0 ? "ring-ink" : "ring-transparent opacity-60 hover:opacity-100"}`}
                        aria-pressed={rank >= 0}
                        aria-label={`Photo ${index + 1}`}
                      >
                        <Photo src={src} alt="" className="aspect-square bg-white!" sizes="64px" />
                        {rank >= 0 ? <span className="absolute left-1 top-1 rounded-full bg-ink px-1.5 text-[0.65rem] text-ivory">{rank + 1}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {product.model3d?.glb ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Model360 glb={product.model3d.glb} alt={product.name} ar={false} className="aspect-[4/5] rounded-2xl ring-1 ring-ink/[0.06]" />
                  {product.video360 ? (
                    <video src={product.video360.url} autoPlay muted loop playsInline className="aspect-[4/5] w-full rounded-2xl bg-white object-cover ring-1 ring-ink/[0.06]" />
                  ) : (
                    <div className="grid aspect-[4/5] place-items-center rounded-2xl bg-ivory text-sm text-ink/50">Pas encore de vidéo</div>
                  )}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-ink/[0.06]">
      <p className="text-xs text-ink/55">{label}</p>
      <p className="mt-1 font-serif text-3xl">{value}</p>
    </div>
  );
}
