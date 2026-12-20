"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/store";
import { euro, formatDate } from "@/lib/format";
import { retailFromCost } from "@/lib/pricing";
import type { MarketCheck } from "@/lib/market-check";
import type { ProposalItem, ProposalList } from "@/lib/types";

/** Proposal list that holds the Alibaba pieces found for this page. */
export const EUROPE_LIST_ID = "vendables-europe";

type Row = { item: ProposalItem; retail: number; check?: MarketCheck; failed?: boolean };

/** Proposal rayon (« Canapés », « Matelas »…) as a catalogue category id. */
function categoryId(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function toCsv(rows: Row[]) {
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const num = (value: number | undefined) => (value == null ? "" : value.toFixed(2).replace(".", ","));
  const header = ["Pièce", "Rayon", "Prix LUMA", "Prix européen (médiane)", "Maximum", "Écart", "Achat Alibaba", "Transport", "Fournisseur", "Lien Alibaba"];
  const lines = rows.map((row) =>
    [
      row.item.name,
      row.item.category,
      num(row.retail),
      num(row.check?.reference),
      num(row.check?.ceiling),
      row.check?.gap == null ? "" : `${Math.round(row.check.gap * 100)} %`,
      num(row.item.purchase),
      num(row.item.transport),
      row.item.supplier ?? "",
      row.item.url,
    ]
      .map(cell)
      .join(";"),
  );
  return `\ufeff${[header.map(cell).join(";"), ...lines].join("\n")}`;
}

/**
 * Atelier > Vendables en Europe : les pièces Alibaba (achat direct, MOQ 1, vendeur en Chine) dont le prix LUMA,
 * calculé avec la formule, reste à moins de 20 % du prix des mêmes pièces ou de pièces proches vendues en Europe.
 * Chaque pièce est contrôlée à nouveau à l'ouverture de la page.
 */
export function AdminEurope() {
  const { adminFetch } = useStore();
  const [list, setList] = useState<ProposalList | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let alive = true;
    adminFetch("/api/admin/proposals", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error ?? "Lecture impossible.");
        if (!alive) return;
        const found = (data as ProposalList[]).find((item) => item.id === EUROPE_LIST_ID) ?? null;
        setList(found);
        setRows((found?.items ?? []).map((item) => ({ item, retail: retailFromCost(item.purchase, item.transport) })));
      })
      .catch((reason: unknown) => alive && setError(reason instanceof Error ? reason.message : "Lecture impossible."));
    return () => {
      alive = false;
    };
  }, [adminFetch]);

  // Price check of every piece, 3 at a time.
  useEffect(() => {
    if (!list) return;
    let alive = true;
    const queue = [...list.items];
    const worker = async () => {
      while (alive && queue.length) {
        const item = queue.shift()!;
        let check: MarketCheck | undefined;
        try {
          const response = await adminFetch("/api/admin/market-check", {
            method: "POST",
            body: JSON.stringify({ name: item.name, category: categoryId(item.category), purchase: item.purchase, transport: item.transport }),
          });
          if (response.ok) check = (await response.json()) as MarketCheck;
        } catch {
          check = undefined;
        }
        if (!alive) return;
        setRows((current) => current.map((row) => (row.item.productId === item.productId ? { ...row, check, failed: !check } : row)));
      }
    };
    void Promise.all([worker(), worker(), worker()]);
    return () => {
      alive = false;
    };
  }, [adminFetch, list]);

  const checked = rows.filter((row) => row.check || row.failed).length;
  const accepted = useMemo(
    () => rows.filter((row) => row.check?.ok === true).sort((a, b) => (a.check?.gap ?? 0) - (b.check?.gap ?? 0)),
    [rows],
  );
  const shown = (showAll ? rows : accepted).filter((row) => !category || row.item.category === category);
  const categories = [...new Set((showAll ? rows : accepted).map((row) => row.item.category))];

  function download() {
    const blob = new Blob([toCsv(accepted)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "luma-vendables-europe.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Vendables en Europe</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink/60">
            Pièces Alibaba en achat direct dont le prix LUMA (formule automatique, transport compris) ne dépasse pas de plus de 20 % le
            prix des pièces proches vendues en Europe. Rien n&apos;est sur le site : dites quelles pièces ajouter.
          </p>
        </div>
        {accepted.length ? (
          <button type="button" onClick={download} className="rounded-full bg-ink px-5 py-2 text-sm text-ivory">
            Télécharger le CSV
          </button>
        ) : null}
      </div>

      {error ? <p className="mt-6 text-sm text-red-700">{error}</p> : null}
      {list === undefined && !error ? <p className="mt-6 text-sm text-ink/60">Chargement…</p> : null}
      {list === null ? <p className="mt-6 text-sm text-ink/60">Aucune recherche enregistrée pour le moment.</p> : null}

      {list ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/70 p-5">
              <p className="text-xs uppercase tracking-wide text-ink/50">Prix accepté</p>
              <p className="mt-1 font-display text-3xl">{accepted.length}</p>
            </div>
            <div className="rounded-2xl bg-white/70 p-5">
              <p className="text-xs uppercase tracking-wide text-ink/50">Pièces contrôlées</p>
              <p className="mt-1 font-display text-3xl">
                {checked} / {rows.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white/70 p-5 text-sm">
              <p className="text-xs uppercase tracking-wide text-ink/50">Recherche</p>
              <p className="mt-1">{formatDate(list.createdAt)}</p>
              {list.criteria ? <p className="mt-1 text-ink/60">{list.criteria}</p> : null}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {["", ...categories].map((value) => (
              <button
                key={value || "tout"}
                type="button"
                onClick={() => setCategory(value)}
                className={`rounded-full px-4 py-2 text-sm ${category === value ? "bg-ink text-ivory" : "bg-white hover:bg-sand/60"}`}
              >
                {value || "Tout"}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-sm text-ink/60">
              <input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} />
              Voir aussi les pièces refusées ou sans comparaison
            </label>
          </div>
          {checked < rows.length ? <p className="mt-4 text-sm text-ink/60">Contrôle des prix en cours…</p> : null}
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((row) => (
              <EuropeCard key={row.item.productId} row={row} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function Verdict({ row }: { row: Row }) {
  const { check } = row;
  if (row.failed) return <p className="mt-3 text-xs text-ink/50">Contrôle des prix indisponible.</p>;
  if (!check) return <p className="mt-3 text-xs text-ink/50">Contrôle en cours…</p>;
  if (check.ok === null) return <p className="mt-3 rounded-lg bg-sand/60 px-3 py-2 text-xs">Aucune pièce proche trouvée en Europe.</p>;
  const percent = Math.round((check.gap ?? 0) * 100);
  return (
    <details className={`mt-3 rounded-lg px-3 py-2 text-xs ${check.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
      <summary className="cursor-pointer font-medium">
        {check.ok ? (percent <= 0 ? "Moins cher qu'en Europe" : "Prix accepté") : "Trop cher"} · {percent > 0 ? "+" : ""}
        {percent} % ({euro(check.reference ?? 0)}, max {euro(check.ceiling ?? 0)})
      </summary>
      <ul className="mt-2 grid gap-1">
        {check.offers.map((offer) => (
          <li key={offer.url} className="flex justify-between gap-2">
            <a href={offer.url} target="_blank" rel="noreferrer" className="truncate underline-offset-2 hover:underline">
              {offer.site} · {offer.name}
            </a>
            <span className="shrink-0">{euro(offer.price)}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function EuropeCard({ row }: { row: Row }) {
  const { item } = row;
  const [photo, setPhoto] = useState(0);
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.images[photo]} alt={item.name} className="aspect-square w-full bg-white object-contain" loading="lazy" />
      {item.images.length > 1 ? (
        <div className="flex gap-1 overflow-x-auto px-3 pt-3">
          {item.images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setPhoto(index)}
              className={`h-12 w-12 shrink-0 overflow-hidden rounded-md border ${index === photo ? "border-ink" : "border-transparent"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-ink/50">{item.category}</p>
        <h2 className="mt-1 font-display text-xl">{item.name}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
          <dt className="text-ink/55">Prix LUMA</dt>
          <dd className="text-right font-medium">{euro(row.retail)}</dd>
          <dt className="text-ink/55">Achat Alibaba</dt>
          <dd className="text-right">{euro(item.purchase)}</dd>
          <dt className="text-ink/55">Transport estimé</dt>
          <dd className="text-right">{euro(item.transport)}</dd>
          <dt className="text-ink/55">Minimum</dt>
          <dd className="text-right">
            {item.moq} pièce{item.moq > 1 ? "s" : ""}
          </dd>
          {item.size ? (
            <>
              <dt className="text-ink/55">Taille</dt>
              <dd className="text-right">{item.size}</dd>
            </>
          ) : null}
        </dl>
        {item.colors?.length ? <p className="mt-2 text-sm text-ink/60">Coloris : {item.colors.join(", ")}</p> : null}
        {item.note ? <p className="mt-2 text-sm text-ink/60">{item.note}</p> : null}
        <Verdict row={row} />
        <p className="mt-2 text-xs text-ink/45">
          {item.supplier ? `${item.supplier} · ` : ""}n° {item.productId}
        </p>
        <a href={item.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm underline underline-offset-4">
          Voir sur Alibaba
        </a>
      </div>
    </article>
  );
}
