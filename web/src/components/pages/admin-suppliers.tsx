"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useStore } from "@/components/store";
import { categoryLabel, euroCents } from "@/lib/format";
import { COST_VAT_RATE } from "@/lib/pricing";
import type { Product } from "@/lib/types";

const UNKNOWN = "Fournisseur non renseigné";
const round = (value: number) => Math.round(value * 100) / 100;

type Row = {
  product: Product;
  purchase?: number;
  priceHT: number;
  /** Sale price before VAT minus the purchase price (transport and fees not counted). */
  gap?: number;
  /** Sale price incl. VAT divided by the purchase price. */
  coefficient?: number;
};

type Supplier = {
  name: string;
  storeUrl?: string;
  origin?: string;
  rows: Row[];
};

/** Name of the supplier of a piece: the one saved from the Alibaba listing, else the shop's subdomain. */
function supplierOf(product: Product) {
  const supplier = product.source?.supplier;
  if (supplier?.name) return supplier;
  if (supplier?.storeUrl) {
    try {
      return { ...supplier, name: new URL(supplier.storeUrl).hostname.split(".")[0] };
    } catch {
      /* fall through */
    }
  }
  return { name: UNKNOWN };
}

function rowFor(product: Product): Row {
  const priceHT = round(product.price / (1 + COST_VAT_RATE));
  const purchase = product.source?.purchase;
  if (purchase == null || purchase <= 0) return { product, purchase, priceHT };
  return { product, purchase, priceHT, gap: round(priceHT - purchase), coefficient: product.price / purchase };
}

function group(products: Product[]): Supplier[] {
  const bySupplier = new Map<string, Supplier>();
  for (const product of products) {
    const info = supplierOf(product);
    const key = info.name.trim().toLowerCase();
    const entry = bySupplier.get(key) ?? { name: info.name, storeUrl: info.storeUrl, origin: info.origin, rows: [] };
    entry.storeUrl ??= info.storeUrl;
    entry.origin ??= info.origin;
    entry.rows.push(rowFor(product));
    bySupplier.set(key, entry);
  }
  const suppliers = [...bySupplier.values()];
  for (const supplier of suppliers) supplier.rows.sort((a, b) => a.product.name.localeCompare(b.product.name, "fr"));
  return suppliers.sort((a, b) => {
    if (a.name === UNKNOWN) return 1;
    if (b.name === UNKNOWN) return -1;
    return b.rows.length - a.rows.length || a.name.localeCompare(b.name, "fr");
  });
}

function totals(rows: Row[]) {
  const priced = rows.filter((row) => row.purchase != null && row.purchase > 0);
  const purchase = round(priced.reduce((sum, row) => sum + (row.purchase ?? 0), 0));
  const price = round(priced.reduce((sum, row) => sum + row.product.price, 0));
  const priceHT = round(priced.reduce((sum, row) => sum + row.priceHT, 0));
  return { count: priced.length, purchase, price, priceHT, gap: round(priceHT - purchase), coefficient: purchase > 0 ? price / purchase : undefined };
}

const money = (value: number | undefined) => (value == null ? "—" : euroCents(value));
const coef = (value: number | undefined) => (value == null ? "—" : `× ${value.toFixed(2).replace(".", ",")}`);

function toCsv(suppliers: Supplier[]) {
  const header = ["Fournisseur", "Boutique", "Pièce", "Catégorie", "Prix d'achat", "Prix de vente TTC", "Prix de vente HT", "Écart HT (vente HT - achat)", "Coefficient (TTC / achat)", "Lien Alibaba"];
  const num = (value: number | undefined) => (value == null ? "" : value.toFixed(2).replace(".", ","));
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const lines = suppliers.flatMap((supplier) =>
    supplier.rows.map((row) =>
      [
        supplier.name,
        supplier.storeUrl ?? "",
        row.product.name,
        categoryLabel[row.product.category] ?? row.product.category,
        num(row.purchase),
        num(row.product.price),
        num(row.priceHT),
        num(row.gap),
        row.coefficient != null ? row.coefficient.toFixed(2).replace(".", ",") : "",
        row.product.source?.url ?? "",
      ]
        .map(cell)
        .join(";"),
    ),
  );
  return "\uFEFF" + [header.map(cell).join(";"), ...lines].join("\r\n");
}

/** Atelier > Fournisseurs : toutes les pièces du site rangées par fournisseur, avec prix d'achat et prix de vente. */
export function AdminSuppliers() {
  const { adminData } = useStore();
  const suppliers = useMemo(() => group(adminData?.products ?? []), [adminData]);
  if (!adminData) return null;

  const all = totals(suppliers.flatMap((supplier) => supplier.rows));
  const pieces = suppliers.reduce((sum, supplier) => sum + supplier.rows.length, 0);

  function download() {
    const blob = new Blob([toCsv(suppliers)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `luma-fournisseurs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const known = suppliers.filter((supplier) => supplier.name !== UNKNOWN).length;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl">Fournisseurs</h1>
          <p className="mt-3 max-w-2xl text-sm font-light text-ink/65">
            Toutes les pièces du site ({pieces}), rangées par fournisseur ({known}), avec le prix d’achat Alibaba retenu et le prix de vente. L’écart
            est le prix de vente HT moins le prix d’achat, sans le transport ni les frais : la marge complète est dans{" "}
            <Link href="/admin/prix" className="underline underline-offset-4">
              Prix et frais
            </Link>
            .
          </p>
        </div>
        <button type="button" onClick={download} className="h-10 rounded-full border border-ink px-4 text-sm hover:bg-ink hover:text-ivory">
          Exporter (CSV)
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        {suppliers.map((supplier) => (
          <a key={supplier.name} href={`#${encodeURIComponent(supplier.name)}`} className="rounded-full border border-sand bg-white px-3 py-1 hover:border-ink">
            {supplier.name} <span className="text-ink/45">({supplier.rows.length})</span>
          </a>
        ))}
      </div>

      <div className="mt-8 overflow-auto">
        <table className="w-full min-w-[56rem] text-left text-sm [&_td]:pr-4 [&_th]:pr-4">
          <thead className="text-xs uppercase tracking-[0.12em] text-ink/45">
            <tr>
              <th className="py-3 font-normal">Pièce</th>
              <th className="font-normal">Catégorie</th>
              <th className="text-right font-normal">Prix d’achat</th>
              <th className="text-right font-normal">Vente TTC</th>
              <th className="text-right font-normal">Vente HT</th>
              <th className="text-right font-normal">Écart HT</th>
              <th className="text-right font-normal">Coef.</th>
            </tr>
          </thead>
          {suppliers.map((supplier) => {
            const sum = totals(supplier.rows);
            return (
              <tbody key={supplier.name} id={encodeURIComponent(supplier.name)} className="scroll-mt-24">
                <tr className="border-t-2 border-ink/20">
                  <td colSpan={7} className="pb-2 pt-6">
                    <span className="font-serif text-2xl">{supplier.name}</span>
                    <span className="ml-3 text-xs text-ink/50">
                      {supplier.rows.length} pièce{supplier.rows.length > 1 ? "s" : ""}
                      {supplier.origin ? ` · ${supplier.origin}` : ""}
                      {supplier.storeUrl ? (
                        <>
                          {" · "}
                          <a href={supplier.storeUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                            Boutique Alibaba
                          </a>
                        </>
                      ) : null}
                    </span>
                  </td>
                </tr>
                {supplier.rows.map((row) => (
                  <tr key={row.product.id} className="border-t border-sand">
                    <td className="py-2">
                      <Link href={`/admin/produits/${row.product.id}`} className="underline-offset-4 hover:underline">
                        {row.product.name}
                      </Link>
                      {row.product.source?.url ? (
                        <a href={row.product.source.url} target="_blank" rel="noreferrer" className="ml-2 text-xs text-ink/45 underline-offset-4 hover:underline">
                          Alibaba
                        </a>
                      ) : null}
                    </td>
                    <td className="text-ink/60">{categoryLabel[row.product.category] ?? row.product.category}</td>
                    <td className="text-right font-medium text-red-700">{money(row.purchase)}</td>
                    <td className="text-right font-medium">{euroCents(row.product.price)}</td>
                    <td className="text-right text-ink/65">{euroCents(row.priceHT)}</td>
                    <td className={`text-right font-medium ${row.gap != null && row.gap < 0 ? "text-red-700" : "text-green-800"}`}>{money(row.gap)}</td>
                    <td className="text-right text-ink/65">{coef(row.coefficient)}</td>
                  </tr>
                ))}
                <tr className="border-t border-sand text-ink/70">
                  <td className="py-2 text-xs uppercase tracking-[0.12em]" colSpan={2}>
                    Total {supplier.name}
                    {sum.count < supplier.rows.length ? ` (${sum.count} pièce${sum.count > 1 ? "s" : ""} avec prix d’achat)` : ""}
                  </td>
                  <td className="text-right text-red-700">{euroCents(sum.purchase)}</td>
                  <td className="text-right">{euroCents(sum.price)}</td>
                  <td className="text-right">{euroCents(sum.priceHT)}</td>
                  <td className="text-right text-green-800">{euroCents(sum.gap)}</td>
                  <td className="text-right">{coef(sum.coefficient)}</td>
                </tr>
              </tbody>
            );
          })}
          <tfoot>
            <tr className="border-t-2 border-ink/40 font-medium">
              <td className="py-3" colSpan={2}>
                Tout le catalogue ({all.count} pièce{all.count > 1 ? "s" : ""} avec prix d’achat, une de chaque)
              </td>
              <td className="text-right text-red-700">{euroCents(all.purchase)}</td>
              <td className="text-right">{euroCents(all.price)}</td>
              <td className="text-right">{euroCents(all.priceHT)}</td>
              <td className="text-right text-green-800">{euroCents(all.gap)}</td>
              <td className="text-right">{coef(all.coefficient)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {pieces > all.count ? (
        <p className="mt-4 text-sm text-ink/55">{pieces - all.count} pièce(s) sans prix d’achat : complétez-les dans leur fiche.</p>
      ) : null}
    </div>
  );
}
