"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Model360 } from "@/components/model-360";
import { Photo } from "@/components/product-card";
import { useStore } from "@/components/store";
import { categoryLabel, formatDateTime } from "@/lib/format";
import { renderTurntable } from "@/lib/turntable";
import type { Product } from "@/lib/types";

const CREDITS_PER_MODEL = 30;
const POLL_MS = 8000;

type Features = { meshy: boolean; storage: boolean };

const running = (product: Product) => Boolean(product.model3dJob && ["PENDING", "IN_PROGRESS"].includes(product.model3dJob.status));

/** Atelier > Vues 360° : modèle 3D de chaque pièce (IA Meshy), sa vidéo qui tourne et la vue 360° des fiches. */
export function AdminViews360() {
  const { adminData, adminFetch, refreshAdmin } = useStore();
  const [features, setFeatures] = useState<Features | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [filming, setFilming] = useState<{ id: string; share: number } | null>(null);
  const [queue, setQueue] = useState<"modeles" | "videos" | null>(null);
  const [photos, setPhotos] = useState<Record<string, string[]>>({});

  useEffect(() => {
    adminFetch("/api/admin/model3d", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setFeatures(data as Features))
      .catch(() => setFeatures({ meshy: false, storage: false }));
  }, [adminFetch]);

  const products = adminData?.products ?? [];
  const inProgress = products.filter(running).map((product) => product.id).join(",");

  // Follows the models Meshy is making, and stores each one as soon as it is ready.
  useEffect(() => {
    if (!inProgress) return;
    const timer = window.setInterval(async () => {
      for (const id of inProgress.split(",")) await adminFetch(`/api/admin/products/${id}/model3d`, { cache: "no-store" }).catch(() => undefined);
      await refreshAdmin();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [inProgress, adminFetch, refreshAdmin]);

  const call = useCallback(
    async (path: string, init?: RequestInit) => {
      const response = await adminFetch(path, init);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error ?? "L'opération n'a pas abouti.");
      return data as Product;
    },
    [adminFetch],
  );

  async function startModel(product: Product) {
    setError("");
    setBusy(product.id);
    try {
      await call(`/api/admin/products/${product.id}/model3d`, { method: "POST", body: JSON.stringify({ images: photos[product.id] ?? [] }) });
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
    setFilming({ id: product.id, share: 0 });
    try {
      const video = await renderTurntable(product.model3d.glb, (share) => setFilming({ id: product.id, share }));
      await call(`/api/admin/products/${product.id}/video`, { method: "POST", body: video, headers: { "Content-Type": "video/mp4" } });
      await refreshAdmin();
    } catch (reason) {
      setError(`${product.name} : ${reason instanceof Error ? reason.message : "la vidéo a échoué"}`);
    } finally {
      setFilming(null);
    }
  }

  async function remove(product: Product, what: "model3d" | "video") {
    setError("");
    setBusy(product.id);
    try {
      await call(`/api/admin/products/${product.id}/${what}`, { method: "DELETE" });
      await refreshAdmin();
    } catch (reason) {
      setError(`${product.name} : ${reason instanceof Error ? reason.message : "échec"}`);
    } finally {
      setBusy(null);
    }
  }

  const withoutModel = products.filter((product) => !product.model3d?.glb && !running(product));
  const withoutVideo = products.filter((product) => product.model3d?.glb && !product.video360);

  async function runQueue(kind: "modeles" | "videos") {
    setQueue(kind);
    for (const product of kind === "modeles" ? withoutModel : withoutVideo) {
      if (kind === "modeles") await startModel(product);
      else await film(product);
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

  const ready = products.filter((product) => product.model3d?.glb).length;
  const videos = products.filter((product) => product.video360).length;
  const working = Boolean(busy || filming || queue);

  return (
    <div>
      <h1 className="font-serif text-5xl">Vues 360°</h1>
      <p className="mt-3 max-w-3xl text-sm font-light text-ink/65">
        Pour chaque pièce, l’IA de Meshy crée un modèle 3D à partir de 1 à 4 photos (la première est la vue de face, environ {CREDITS_PER_MODEL} crédits par modèle, 3 à 5 minutes).
        Le modèle sert à la vue 360° de la fiche, que le client tourne au doigt, et à « Voir chez moi » en réalité augmentée. Ensuite, « Faire la vidéo » filme la pièce qui fait un tour complet (MP4, 8 s), affichée sur la fiche et à télécharger pour les réseaux.
      </p>

      {features && !features.meshy ? (
        <p className="mt-5 rounded-2xl bg-[#fbeee0] p-4 text-sm">
          La clé Meshy n’est pas encore réglée : créez une clé API sur meshy.ai (offre Pro ou plus), puis ajoutez-la sur Vercel sous le nom <code>MESHY_API_KEY</code> et redéployez.
        </p>
      ) : null}
      {features && !features.storage ? <p className="mt-3 rounded-2xl bg-[#fbeee0] p-4 text-sm">Le stockage Vercel Blob n’est pas branché : les modèles et vidéos ne peuvent pas être enregistrés.</p> : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Pièces" value={products.length} />
        <Stat label="Modèles 3D prêts" value={ready} />
        <Stat label="Vidéos 360°" value={videos} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={working || !features?.meshy || !withoutModel.length}
          onClick={() => void runQueue("modeles")}
          className="rounded-full bg-ink px-5 py-2.5 text-sm text-ivory disabled:opacity-40"
        >
          {queue === "modeles" ? "Lancement…" : `Créer les ${withoutModel.length} modèles manquants (≈ ${withoutModel.length * CREDITS_PER_MODEL} crédits)`}
        </button>
        <button
          type="button"
          disabled={working || !withoutVideo.length}
          onClick={() => void runQueue("videos")}
          className="rounded-full border border-ink px-5 py-2.5 text-sm disabled:opacity-40"
        >
          {queue === "videos" ? "Vidéos en cours…" : `Faire les ${withoutVideo.length} vidéos manquantes`}
        </button>
      </div>

      {error ? <p className="mt-5 text-sm text-red-700">{error}</p> : null}

      {filming ? <p className="mt-5 text-sm text-ink/70">Vidéo en cours… {Math.round(filming.share * 100)} % · gardez cet onglet ouvert.</p> : null}

      <div className="mt-8 space-y-4">
        {products.map((product) => {
          const job = product.model3dJob;
          const chosen = photos[product.id] ?? [product.images[0]];
          return (
            <section key={product.id} className="rounded-[1.5rem] bg-white p-5 ring-1 ring-ink/[0.06]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/50">{categoryLabel[product.category]}</p>
                  <h2 className="mt-1 font-serif text-2xl">
                    <Link href={`/produit/${product.slug}`} className="hover:underline">{product.name}</Link>
                  </h2>
                  <p className="mt-1 text-sm text-ink/65">
                    {product.model3d?.glb ? "Modèle 3D prêt" : running(product) ? `Modèle en cours chez Meshy… ${job?.progress ?? 0} %` : job?.status === "FAILED" ? "Le dernier essai a échoué" : "Pas encore de modèle 3D"}
                    {product.video360 ? ` · vidéo du ${formatDateTime(product.video360.createdAt)}` : ""}
                  </p>
                  {job?.error ? <p className="mt-1 text-sm text-red-700">{job.error}</p> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!product.model3d?.glb ? (
                    <button type="button" disabled={working || running(product) || !features?.meshy} onClick={() => void startModel(product)} className="rounded-full bg-ink px-4 py-2 text-sm text-ivory disabled:opacity-40">
                      {busy === product.id ? "Envoi…" : job?.status === "FAILED" ? "Réessayer" : "Créer le modèle 3D"}
                    </button>
                  ) : (
                    <>
                      <button type="button" disabled={working} onClick={() => void film(product)} className="rounded-full bg-ink px-4 py-2 text-sm text-ivory disabled:opacity-40">
                        {filming?.id === product.id ? `Vidéo… ${Math.round(filming.share * 100)} %` : product.video360 ? "Refaire la vidéo" : "Faire la vidéo"}
                      </button>
                      {product.video360 ? (
                        <a href={product.video360.url} download={`${product.slug}-360.mp4`} target="_blank" rel="noreferrer" className="rounded-full border border-ink/20 px-4 py-2 text-sm">
                          Télécharger la vidéo
                        </a>
                      ) : null}
                      <button type="button" disabled={working} onClick={() => void remove(product, "model3d")} className="rounded-full border border-ink/20 px-4 py-2 text-sm disabled:opacity-40">
                        Supprimer le modèle
                      </button>
                    </>
                  )}
                </div>
              </div>

              {!product.model3d?.glb && !running(product) ? (
                <div className="mt-4">
                  <p className="text-xs text-ink/55">Photos envoyées à l’IA ({chosen.length}/4, dans l’ordre des clics : la 1ʳᵉ est la face). Prenez la pièce seule, sur fond uni, sous plusieurs angles.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.images.map((src, index) => {
                      const rank = chosen.indexOf(src);
                      return (
                        <button
                          key={`${index}-${src}`}
                          type="button"
                          onClick={() => togglePhoto(product, src)}
                          className={`relative w-20 overflow-hidden rounded-xl ring-2 ${rank >= 0 ? "ring-ink" : "ring-transparent opacity-60 hover:opacity-100"}`}
                          aria-pressed={rank >= 0}
                          aria-label={`Photo ${index + 1}`}
                        >
                          <Photo src={src} alt="" className="aspect-square bg-white!" sizes="80px" />
                          {rank >= 0 ? <span className="absolute left-1 top-1 rounded-full bg-ink px-1.5 text-[0.65rem] text-ivory">{rank + 1}</span> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {product.model3d?.glb ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Model360 glb={product.model3d.glb} usdz={product.model3d.usdz} alt={product.name} ar={false} className="aspect-[4/5] rounded-2xl ring-1 ring-ink/[0.06]" />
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
