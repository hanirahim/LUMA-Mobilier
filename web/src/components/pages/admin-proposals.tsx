"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/store";
import { euro, formatDate } from "@/lib/format";
import { retailFromCost } from "@/lib/pricing";
import type { MarketCheck } from "@/lib/market-check";
import type { ProposalItem, ProposalList } from "@/lib/types";

/** At most 3 price checks at a time, so a long list does not flood the server. */
let running = 0;
const waiting: (() => void)[] = [];
async function limited<T>(task: () => Promise<T>) {
  if (running >= 3) await new Promise<void>((resolve) => waiting.push(resolve));
  running += 1;
  try {
    return await task();
  } finally {
    running -= 1;
    waiting.shift()?.();
  }
}

/** Proposal rayon (« canapés », « Chaises »…) as a catalogue category id. */
function categoryId(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** Atelier > Propositions : les pièces trouvées sur Alibaba, à valider avant de les ajouter au site. */
export function AdminProposals() {
  const { adminFetch } = useStore();
  const [lists, setLists] = useState<ProposalList[] | null>(null);
  const [error, setError] = useState("");
  const [listId, setListId] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    let alive = true;
    adminFetch("/api/admin/proposals", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!alive) return;
        if (!response.ok) throw new Error(data?.error ?? "Lecture impossible.");
        setLists(data as ProposalList[]);
      })
      .catch((reason: unknown) => alive && setError(reason instanceof Error ? reason.message : "Lecture impossible."));
    return () => {
      alive = false;
    };
  }, [adminFetch]);

  const list = lists?.find((item) => item.id === listId) ?? lists?.[0];
  const categories = useMemo(() => [...new Set((list?.items ?? []).map((item) => item.category))], [list]);
  const items = (list?.items ?? []).filter((item) => !category || item.category === category);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Propositions</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink/60">
            Pièces trouvées sur Alibaba avec vos critères. Rien n&apos;est encore sur le site : dites quelles pièces garder.
          </p>
        </div>
        {lists && lists.length > 1 ? (
          <select
            className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm"
            value={list?.id}
            onChange={(event) => {
              setListId(event.target.value);
              setCategory("");
            }}
          >
            {lists.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} · {formatDate(item.createdAt)}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {error ? <p className="mt-6 text-sm text-red-700">{error}</p> : null}
      {!lists && !error ? <p className="mt-6 text-sm text-ink/60">Chargement…</p> : null}
      {lists && !list ? <p className="mt-6 text-sm text-ink/60">Aucune proposition pour le moment.</p> : null}

      {list ? (
        <>
          <div className="mt-6 rounded-2xl bg-white/70 p-5 text-sm">
            <p className="font-medium">
              {list.title} · {list.items.length} pièces · {formatDate(list.createdAt)}
            </p>
            {list.criteria ? <p className="mt-1 text-ink/60">{list.criteria}</p> : null}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {["", ...categories].map((value) => (
              <button
                key={value || "tout"}
                type="button"
                onClick={() => setCategory(value)}
                className={`rounded-full px-4 py-2 text-sm ${category === value ? "bg-ink text-ivory" : "bg-white hover:bg-sand/60"}`}
              >
                {value ? `${value} (${list.items.filter((item) => item.category === value).length})` : `Tout (${list.items.length})`}
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <ProposalCard key={item.productId} item={item} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function MarketBadge({ item }: { item: ProposalItem }) {
  const { adminFetch } = useStore();
  const [check, setCheck] = useState<MarketCheck | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    limited(() =>
      adminFetch("/api/admin/market-check", {
        method: "POST",
        body: JSON.stringify({ name: item.name, category: categoryId(item.category), purchase: item.purchase, transport: item.transport }),
      }).then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status))))),
    )
      .then((data) => alive && setCheck(data as MarketCheck))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [adminFetch, item]);
  if (failed) return <p className="mt-3 text-xs text-ink/50">Contrôle des prix indisponible.</p>;
  if (!check) return <p className="mt-3 text-xs text-ink/50">Contrôle des prix en Europe…</p>;
  if (check.ok === null) return <p className="mt-3 rounded-lg bg-sand/60 px-3 py-2 text-xs">Aucune pièce proche trouvée en Europe : à vérifier.</p>;
  const margin = Math.round((check.margin ?? 0) * 100);
  return (
    <details className={`mt-3 rounded-lg px-3 py-2 text-xs ${check.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
      <summary className="cursor-pointer font-medium">
        {check.ok ? `Prix accepté · vendu ${euro(check.price)}` : "Refusé : marge trop faible"} · prix Europe {euro(check.reference ?? 0)}
        {check.margin != null ? ` · marge ${margin} %` : ""}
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

function ProposalCard({ item }: { item: ProposalItem }) {
  const [photo, setPhoto] = useState(0);
  const retail = retailFromCost(item.purchase, item.transport);
  const usd =
    item.priceUsd.min && item.priceUsd.min !== item.priceUsd.max ? `${item.priceUsd.min}–${item.priceUsd.max} $` : `${item.priceUsd.max} $`;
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
          <dt className="text-ink/55">Prix de vente estimé</dt>
          <dd className="text-right font-medium">{euro(retail)}</dd>
          <dt className="text-ink/55">Achat Alibaba</dt>
          <dd className="text-right">
            {euro(item.purchase)} <span className="text-ink/45">({usd})</span>
          </dd>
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
        <MarketBadge item={item} />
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
