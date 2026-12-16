"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/components/store";
import { categoryLabel, euroCents } from "@/lib/format";
import { COST_FEES_RATE, COST_VAT_RATE, purchaseShipping } from "@/lib/pricing";
import type { CategoryId, Product } from "@/lib/types";

type Row = {
  product: Product;
  /** Unit price paid to the supplier (top of the Alibaba range). */
  purchase?: number;
  /** Price range as listed on Alibaba. */
  wholesale?: string;
  moq?: number;
  /** Estimated freight from China to France for one piece. */
  transport?: number;
  /** Customs, handling and payment fees: a share of purchase + freight. */
  fees?: number;
  /** All logistics costs for one piece: freight + fees. */
  logistics?: number;
  /** Purchase + logistics. */
  landed?: number;
  priceHT: number;
  vat: number;
  /** Delivery charged to the customer for this piece bought alone. */
  delivery: number;
  margin?: number;
  marginRate?: number;
};

const round = (value: number) => Math.round(value * 100) / 100;

function rowFor(product: Product): Row {
  const priceHT = round(product.price / (1 + COST_VAT_RATE));
  const vat = round(product.price - priceHT);
  const delivery = purchaseShipping(product.price);
  const purchase = product.source?.purchase;
  const transport = product.source?.transport;
  const base: Row = { product, purchase, transport, wholesale: product.source?.wholesale, moq: product.source?.moq, priceHT, vat, delivery };
  if (purchase == null || transport == null) return base;
  const fees = round((purchase + transport) * COST_FEES_RATE);
  const logistics = round(transport + fees);
  const landed = round(purchase + logistics);
  const margin = round(priceHT - landed);
  return { ...base, fees, logistics, landed, margin, marginRate: priceHT > 0 ? margin / priceHT : undefined };
}

function money(value: number | undefined) {
  return value == null ? "—" : euroCents(value);
}

function toCsv(rows: Row[]) {
  const header = [
    "Pièce",
    "Catégorie",
    "Fournisseur",
    "Prix Alibaba",
    "MOQ",
    "Prix d'achat retenu",
    "Transport Chine-France",
    `Frais douane/manutention (${COST_FEES_RATE * 100} %)`,
    "Total logistique",
    "Coût de revient",
    "Prix de vente HT",
    "TVA",
    "Prix de vente TTC",
    "Livraison client",
    "Marge HT",
    "Marge %",
    "Lien Alibaba",
  ];
  const num = (value: number | undefined) => (value == null ? "" : value.toFixed(2).replace(".", ","));
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const lines = rows.map((row) =>
    [
      row.product.name,
      categoryLabel[row.product.category],
      row.product.source?.supplier?.name ?? "",
      row.wholesale ?? "",
      row.moq != null ? String(row.moq) : "",
      num(row.purchase),
      num(row.transport),
      num(row.fees),
      num(row.logistics),
      num(row.landed),
      num(row.priceHT),
      num(row.vat),
      num(row.product.price),
      num(row.delivery),
      num(row.margin),
      row.marginRate != null ? `${Math.round(row.marginRate * 100)} %` : "",
      row.product.source?.url ?? "",
    ]
      .map(cell)
      .join(";"),
  );
  return "\uFEFF" + [header.map(cell).join(";"), ...lines].join("\r\n");
}

export function AdminPricing() {
  const { adminData } = useStore();
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const rows = useMemo(() => (adminData?.products ?? []).map(rowFor), [adminData]);
  if (!adminData) return null;

  const shown = category === "all" ? rows : rows.filter((row) => row.product.category === category);
  const categories = Array.from(new Set(rows.map((row) => row.product.category)));
  const complete = shown.filter((row) => row.landed != null);
  const sum = (pick: (row: Row) => number | undefined) => round(complete.reduce((total, row) => total + (pick(row) ?? 0), 0));
  const totals = {
    purchase: sum((row) => row.purchase),
    transport: sum((row) => row.transport),
    fees: sum((row) => row.fees),
    logistics: sum((row) => row.logistics),
    landed: sum((row) => row.landed),
    priceHT: sum((row) => row.priceHT),
    vat: sum((row) => row.vat),
    price: sum((row) => row.product.price),
    margin: sum((row) => row.margin),
  };

  function download() {
    const blob = new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `luma-prix-et-frais-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const group = "border-l border-sand pl-3";
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl">Prix et frais</h1>
          <p className="mt-3 max-w-2xl text-sm font-light text-ink/65">
            Pour chaque pièce, à l’unité : le prix d’achat Alibaba, le prix de vente, et à côté tous les frais de logistique. Le transport est une
            estimation par pièce ; les frais ({COST_FEES_RATE * 100} % de l’achat et du transport) couvrent douane, manutention et paiement. La marge
            est calculée hors TVA. La livraison client est ce que paie l’acheteur pour cette pièce seule (offerte dès 800 €).
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as CategoryId | "all")}
            className="h-10 rounded-xl border border-sand bg-white px-3 text-sm"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((id) => (
              <option key={id} value={id}>
                {categoryLabel[id]}
              </option>
            ))}
          </select>
          <button type="button" onClick={download} className="h-10 rounded-full border border-ink px-4 text-sm hover:bg-ink hover:text-ivory">
            Exporter (CSV)
          </button>
        </div>
      </div>

      <div className="mt-8 overflow-auto">
        <table className="w-full min-w-[84rem] text-left text-sm [&_td]:whitespace-nowrap [&_td]:pr-3 [&_th]:pr-3">
          <thead className="text-xs uppercase tracking-[0.12em] text-ink/45">
            <tr>
              <th className="sticky left-0 z-10 bg-ivory py-2 font-normal" />
              <th colSpan={3} className={`${group} py-2 font-medium text-red-700`}>
                Achat
              </th>
              <th colSpan={3} className={`${group} py-2 font-medium text-ink/70`}>
                Vente
              </th>
              <th colSpan={4} className={`${group} py-2 font-medium text-ink/70`}>
                Frais de logistique
              </th>
              <th colSpan={3} className={`${group} py-2 font-medium text-ink/70`}>
                Résultat
              </th>
            </tr>
            <tr>
              <th className="sticky left-0 z-10 bg-ivory py-3 font-normal">Pièce</th>
              <th className={`${group} font-normal`}>Prix Alibaba</th>
              <th className="font-normal">MOQ</th>
              <th className="font-normal">Retenu</th>
              <th className={`${group} font-normal`}>HT</th>
              <th className="font-normal">TVA {COST_VAT_RATE * 100} %</th>
              <th className="font-normal">TTC</th>
              <th className={`${group} font-normal`}>Transport Chine → France</th>
              <th className="font-normal">Douane, manutention ({COST_FEES_RATE * 100} %)</th>
              <th className="font-normal">Total logistique</th>
              <th className="font-normal">Livraison client</th>
              <th className={`${group} font-normal`}>Coût de revient</th>
              <th className="font-normal">Marge HT</th>
              <th className="font-normal">Marge</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.product.id} className="border-t border-sand align-top">
                <td className="sticky left-0 z-10 min-w-[13rem] !whitespace-normal bg-ivory py-3 pr-3">
                  <Link href={`/admin/produits/${row.product.id}`} className="underline-offset-4 hover:underline">
                    {row.product.name}
                  </Link>
                  <div className="text-xs text-ink/45">
                    {categoryLabel[row.product.category]}
                    {row.product.source?.supplier?.name ? ` · ${row.product.source.supplier.name}` : ""}
                    {row.product.source?.url ? (
                      <>
                        {" · "}
                        <a href={row.product.source.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                          Alibaba
                        </a>
                      </>
                    ) : null}
                  </div>
                </td>
                <td className={`${group} text-ink/65`}>{row.wholesale ?? "—"}</td>
                <td>{row.moq ?? "—"}</td>
                <td className="font-medium text-red-700">{money(row.purchase)}</td>
                <td className={group}>{money(row.priceHT)}</td>
                <td className="text-ink/65">{money(row.vat)}</td>
                <td className="font-medium">{money(row.product.price)}</td>
                <td className={group}>{money(row.transport)}</td>
                <td>{money(row.fees)}</td>
                <td className="font-medium">{money(row.logistics)}</td>
                <td className="text-ink/65">{row.delivery === 0 ? "Offerte" : money(row.delivery)}</td>
                <td className={`${group} font-medium text-red-700`}>{money(row.landed)}</td>
                <td className={row.margin != null && row.margin < 0 ? "font-medium text-red-700" : "font-medium text-green-800"}>{money(row.margin)}</td>
                <td>{row.marginRate != null ? `${Math.round(row.marginRate * 100)} %` : "—"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink/20 font-medium">
              <td className="sticky left-0 z-10 !whitespace-normal bg-ivory py-3">
                Total ({complete.length} pièce{complete.length > 1 ? "s" : ""}, une de chaque)
              </td>
              <td className={group} />
              <td />
              <td className="text-red-700">{euroCents(totals.purchase)}</td>
              <td className={group}>{euroCents(totals.priceHT)}</td>
              <td>{euroCents(totals.vat)}</td>
              <td>{euroCents(totals.price)}</td>
              <td className={group}>{euroCents(totals.transport)}</td>
              <td>{euroCents(totals.fees)}</td>
              <td>{euroCents(totals.logistics)}</td>
              <td />
              <td className={`${group} text-red-700`}>{euroCents(totals.landed)}</td>
              <td className="text-green-800">{euroCents(totals.margin)}</td>
              <td>{totals.priceHT > 0 ? `${Math.round((totals.margin / totals.priceHT) * 100)} %` : "—"}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {shown.length > complete.length ? (
        <p className="mt-4 text-sm text-ink/55">
          {shown.length - complete.length} pièce(s) sans prix d’achat ou sans transport : complétez-les dans leur fiche pour voir la marge.
        </p>
      ) : null}
    </div>
  );
}
