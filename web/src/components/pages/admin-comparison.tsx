"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/store";
import { categoryLabel, euro, formatDate } from "@/lib/format";
import type { CategoryId, CompetitorOffer, PriceComparison, Product } from "@/lib/types";

type Row = {
  product: Product;
  comparison?: PriceComparison;
  offers: CompetitorOffer[];
  cheapest?: CompetitorOffer;
  /** True when at least one shop sells the very same model (offer without `similar`). */
  sameModel: boolean;
  /** LUMA price minus the cheapest French price (same model first, else close models), as a share of that price. */
  gap?: number;
};

type Filter = "all" | "same" | "dearer" | "cheaper" | "missing";

function rowFor(product: Product, comparison: PriceComparison | undefined): Row {
  // Same models first, then close ones, each by price.
  const offers = [...(comparison?.offers ?? [])].sort((a, b) => Number(!!a.similar) - Number(!!b.similar) || a.price - b.price);
  const sameModel = offers.some((offer) => !offer.similar);
  const cheapest = offers[0];
  const gap = cheapest ? (product.price - cheapest.price) / cheapest.price : undefined;
  return { product, comparison, offers, cheapest, sameModel, gap };
}

function gapLabel(gap: number) {
  const percent = Math.round(Math.abs(gap) * 100);
  if (percent === 0) return "Même prix";
  return gap > 0 ? `LUMA ${percent} % plus cher` : `LUMA ${percent} % moins cher`;
}

function gapTone(gap: number) {
  if (gap <= 0.05) return "bg-emerald-100 text-emerald-900";
  if (gap <= 0.3) return "bg-amber-100 text-amber-900";
  return "bg-red-100 text-red-900";
}

function toCsv(rows: Row[]) {
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const num = (value: number | undefined) => (value == null ? "" : value.toFixed(2).replace(".", ","));
  const header = ["Pièce LUMA", "Catégorie", "Prix LUMA", "Site", "Pièce du site", "Prix du site", "Modèle", "Écart", "Lien"];
  const lines = rows.flatMap((row) =>
    row.offers.length
      ? row.offers.map((offer) =>
          [
            row.product.name,
            categoryLabel[row.product.category],
            num(row.product.price),
            offer.site,
            offer.name,
            num(offer.price),
            offer.similar ? "proche" : "même modèle",
            `${Math.round(((row.product.price - offer.price) / offer.price) * 100)} %`,
            offer.url,
          ]
            .map(cell)
            .join(";"),
        )
      : [[row.product.name, categoryLabel[row.product.category], num(row.product.price), "", "", "", "", "", ""].map(cell).join(";")],
  );
  return "\uFEFF" + [header.map(cell).join(";"), ...lines].join("\r\n");
}

/** Atelier > Comparaison : prix LUMA à côté des prix des mêmes pièces (ou proches) sur les sites européens. */
export function AdminComparison() {
  const { adminData, adminFetch } = useStore();
  const [comparisons, setComparisons] = useState<PriceComparison[] | null>(null);
  const [error, setError] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    let alive = true;
    adminFetch("/api/admin/comparisons", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!alive) return;
        if (!response.ok) throw new Error(data?.error ?? "Lecture impossible.");
        setComparisons(data as PriceComparison[]);
      })
      .catch((reason: unknown) => alive && setError(reason instanceof Error ? reason.message : "Lecture impossible."));
    return () => {
      alive = false;
    };
  }, [adminFetch]);

  const rows = useMemo(() => {
    const byId = new Map((comparisons ?? []).map((item) => [item.productId, item]));
    return (adminData?.products ?? []).map((product) => rowFor(product, byId.get(product.id)));
  }, [adminData, comparisons]);

  if (!adminData) return null;

  const categories = Array.from(new Set(rows.map((row) => row.product.category)));
  const inCategory = category === "all" ? rows : rows.filter((row) => row.product.category === category);
  const compared = inCategory.filter((row) => row.gap != null);
  const dearer = compared.filter((row) => (row.gap ?? 0) > 0.05);
  const cheaper = compared.filter((row) => (row.gap ?? 0) <= 0.05);
  const missing = inCategory.filter((row) => row.gap == null);
  const same = inCategory.filter((row) => row.sameModel);
  const listed = { all: inCategory, same, dearer, cheaper, missing }[filter];
  const shown = [...listed].sort(
    (a, b) => (b.gap ?? -99) - (a.gap ?? -99),
  );
  const median = (() => {
    const gaps = compared.map((row) => row.gap as number).sort((a, b) => a - b);
    if (!gaps.length) return undefined;
    const middle = Math.floor(gaps.length / 2);
    return gaps.length % 2 ? gaps[middle] : (gaps[middle - 1] + gaps[middle]) / 2;
  })();
  const lastCheck = (comparisons ?? []).map((item) => item.checkedAt).sort().at(-1);

  function download() {
    const blob = new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `luma-comparaison-prix-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const tabs: [Filter, string, number][] = [
    ["all", "Tout", inCategory.length],
    ["same", "Même modèle trouvé", same.length],
    ["dearer", "LUMA plus cher", dearer.length],
    ["cheaper", "LUMA au prix ou moins cher", cheaper.length],
    ["missing", "Sans équivalent trouvé", missing.length],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl">Comparaison des prix</h1>
          <p className="mt-3 max-w-2xl text-sm font-light text-ink/65">
            Chaque pièce du catalogue à côté des pièces vendues en Europe (France, Allemagne, Espagne, Italie, Pays-Bas, Belgique).
            « Même modèle » : la même référence, reconnue à sa photo, revendue en Europe. « Modèle proche » : une pièce qui ressemble, pas la même référence. Prix TTC affichés par les sites
            {lastCheck ? `, relevés le ${formatDate(lastCheck)}` : ""}. L&apos;écart se calcule sur le même modèle quand il existe, sinon
            sur le modèle proche le moins cher.
          </p>
        </div>
        <button type="button" onClick={download} className="rounded-full bg-ink px-5 py-2.5 text-sm text-ivory">
          Télécharger (CSV)
        </button>
      </div>

      {error ? <p className="mt-6 text-sm text-red-700">{error}</p> : null}
      {!comparisons && !error ? <p className="mt-6 text-sm text-ink/60">Chargement…</p> : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-5">
        <Stat label="Pièces comparées" value={`${compared.length} / ${inCategory.length}`} />
        <Stat label="Même modèle trouvé" value={String(same.length)} />
        <Stat label="LUMA plus cher (+5 % et plus)" value={String(dearer.length)} />
        <Stat label="LUMA au prix ou moins cher" value={String(cheaper.length)} />
        <Stat label="Écart médian" value={median == null ? "—" : `${median > 0 ? "+" : ""}${Math.round(median * 100)} %`} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", ...categories] as (CategoryId | "all")[]).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setCategory(value)}
            className={`rounded-full px-4 py-2 text-sm ${category === value ? "bg-ink text-ivory" : "bg-white hover:bg-sand/60"}`}
          >
            {value === "all" ? "Toutes catégories" : categoryLabel[value]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {tabs.map(([value, label, count]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full border px-4 py-1.5 text-xs ${filter === value ? "border-ink bg-ink/5" : "border-ink/15"}`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {shown.map((row) => (
          <ComparisonCard key={row.product.id} row={row} />
        ))}
        {!shown.length && comparisons ? <p className="text-sm text-ink/60">Aucune pièce ici.</p> : null}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4">
      <p className="text-xs text-ink/55">{label}</p>
      <p className="mt-1 font-serif text-3xl">{value}</p>
    </div>
  );
}

function ComparisonCard({ row }: { row: Row }) {
  const { product, offers, gap, comparison, sameModel } = row;
  return (
    <article className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-[220px_1fr]">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.images[0]} alt={product.name} className="aspect-square w-full rounded-xl bg-white object-contain" loading="lazy" />
        <p className="mt-3 text-xs uppercase tracking-wide text-ink/50">{categoryLabel[product.category]}</p>
        <Link href={`/produit/${product.slug}`} target="_blank" className="font-serif text-xl underline-offset-4 hover:underline">
          {product.name}
        </Link>
        <p className="mt-1 text-lg font-medium">{euro(product.price)}</p>
        {gap != null ? <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${gapTone(gap)}`}>{gapLabel(gap)}</span> : null}
        {gap != null ? (
          <p className="mt-2 text-xs text-ink/55">{sameModel ? "Comparé au même modèle" : "Aucun même modèle trouvé : comparé à des modèles proches"}</p>
        ) : null}
      </div>
      <div>
        {offers.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {offers.map((offer) => {
              const offerGap = (product.price - offer.price) / offer.price;
              return (
                <li key={offer.url} className={`flex gap-3 rounded-xl border p-3 ${offer.similar ? "border-ink/10" : "border-emerald-600/40 bg-emerald-50/40"}`}>
                  {offer.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={offer.image} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" loading="lazy" />
                  ) : null}
                  <div className="min-w-0 text-sm">
                    <p className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink/55">
                      {offer.site}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] normal-case tracking-normal ${offer.similar ? "bg-ink/5 text-ink/60" : "bg-emerald-600 text-white"}`}
                      >
                        {offer.similar ? "Modèle proche" : "Même modèle"}
                      </span>
                    </p>
                    <a href={offer.url} target="_blank" rel="noreferrer" className="line-clamp-2 underline-offset-4 hover:underline">
                      {offer.name}
                    </a>
                    <p className="mt-1 font-medium">{euro(offer.price)}</p>
                    <p className="text-xs text-ink/55">
                      {Math.round(offerGap * 100) === 0
                        ? "même prix que LUMA"
                        : `LUMA ${offerGap > 0 ? "+" : ""}${Math.round(offerGap * 100)} %`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink/55">Aucune pièce équivalente trouvée en Europe pour le moment.</p>
        )}
        {comparison?.note ? <p className="mt-3 text-sm text-ink/60">{comparison.note}</p> : null}
      </div>
    </article>
  );
}
