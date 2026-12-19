"use client";

import Link from "next/link";
import { euroCents, formatDate } from "@/lib/format";
import {
  SUPPLIER_AUDIT_DATE,
  conceptAudit,
  liveAudit,
  rejectedBackups,
  suppliers,
  verdictFor,
  type SupplierKey,
  type SupplierStats,
  type Verdict,
} from "@/lib/supplier-audit";

const verdictLabel: Record<Verdict, string> = { fiable: "Fiable", surveiller: "À surveiller", risque: "Risqué" };
const verdictTone: Record<Verdict, string> = {
  fiable: "bg-emerald-100 text-emerald-900",
  surveiller: "bg-amber-100 text-amber-900",
  risque: "bg-red-100 text-red-900",
};

const alibabaUrl = (id: string) => `https://www.alibaba.com/product-detail/x_${id}.html`;
const num = (value: number) => String(value).replace(".", ",");

function Badge({ stats }: { stats: SupplierStats }) {
  const { verdict, reasons } = verdictFor(stats);
  return (
    <span title={reasons.join(" · ")} className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${verdictTone[verdict]}`}>
      {verdictLabel[verdict]}
    </span>
  );
}

function Facts({ stats }: { stats: SupplierStats }) {
  const facts = [
    `${stats.years} an${stats.years > 1 ? "s" : ""} sur Alibaba`,
    stats.kind,
    stats.verified ? "vérifié Alibaba" : "non vérifié",
    stats.assessed ? "audit sur site" : null,
    stats.goldPlus ? "Gold Plus" : null,
    stats.rating != null ? `${num(stats.rating)}/5 (${stats.ratings} note${(stats.ratings ?? 0) > 1 ? "s" : ""})` : "aucune note",
    `${stats.reviews} avis`,
    stats.onTime != null ? `${num(stats.onTime)} % à l’heure` : null,
    stats.shipDays != null ? `expédie en ${stats.shipDays} j en moyenne` : null,
    stats.disputes != null ? `litiges ${num(stats.disputes)} %` : "litiges : pas de chiffre",
    stats.orders6m != null ? `${stats.orders6m} commandes en 6 mois` : null,
    `réponse ${stats.responseTime}`,
  ].filter(Boolean);
  const { reasons } = verdictFor(stats);
  return (
    <div className="text-xs leading-relaxed text-ink/60">
      <p>{facts.join(" · ")}</p>
      <p>Certificats : {stats.certificates.length ? stats.certificates.join(", ") : "aucun affiché"}</p>
      {reasons.length ? <p className="text-ink/80">À noter : {reasons.join(" · ")}</p> : null}
    </div>
  );
}

function SupplierLine({ k, alibabaId }: { k: SupplierKey; alibabaId: string }) {
  const stats: SupplierStats = suppliers[k];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{stats.name}</span>
        <Badge stats={stats} />
        <a href={alibabaUrl(alibabaId)} target="_blank" rel="noreferrer" className="text-xs text-ink/45 underline-offset-4 hover:underline">
          Fiche Alibaba
        </a>
        {stats.shop ? (
          <a href={`https://${stats.shop}.en.alibaba.com`} target="_blank" rel="noreferrer" className="text-xs text-ink/45 underline-offset-4 hover:underline">
            Boutique
          </a>
        ) : null}
      </div>
      <Facts stats={stats} />
    </div>
  );
}

/** Atelier > Fiabilité fournisseurs : relevé Alibaba des fournisseurs en ligne et de la liste concept, avec un secours par pièce. */
export function AdminReliability() {
  const live = liveAudit.map((row) => ({ row, verdict: verdictFor(suppliers[row.supplier]).verdict }));
  const count = (verdict: Verdict) => live.filter((item) => item.verdict === verdict).length;

  return (
    <div>
      <h1 className="font-serif text-5xl">Fiabilité fournisseurs</h1>
      <p className="mt-3 max-w-3xl text-sm font-light text-ink/65">
        Relevé du {formatDate(SUPPLIER_AUDIT_DATE)} sur les fiches Alibaba : ancienneté, vérification, note et avis de la boutique, expédition à
        l’heure, délai moyen, litiges et certificats. Rien n’a été modifié sur le site ni envoyé aux fournisseurs. Passez la souris sur un badge
        pour voir la raison.
      </p>
      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <span className={`rounded-full px-3 py-1 ${verdictTone.fiable}`}>{count("fiable")} fiable(s)</span>
        <span className={`rounded-full px-3 py-1 ${verdictTone.surveiller}`}>{count("surveiller")} à surveiller</span>
        <span className={`rounded-full px-3 py-1 ${verdictTone.risque}`}>{count("risque")} risqué(s)</span>
        <span className="px-1 py-1 text-ink/50">sur les {live.length} pièces en ligne</span>
      </div>

      <h2 className="mt-10 font-serif text-3xl">Pièces en ligne et fournisseur de secours</h2>
      <div className="mt-4 divide-y divide-sand border-y border-sand">
        {liveAudit.map((row) => (
          <section key={row.productId} className="grid gap-4 py-5 md:grid-cols-[14rem_1fr_1fr]">
            <div>
              <Link href={`/admin/produits/${row.productId}`} className="font-serif text-xl underline-offset-4 hover:underline">
                {row.name}
              </Link>
              <p className="text-xs text-ink/50">Achat {euroCents(row.purchase)}</p>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-[0.12em] text-ink/45">Fournisseur actuel</p>
              <SupplierLine k={row.supplier} alibabaId={row.alibabaId} />
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-[0.12em] text-ink/45">Secours (pièce proche)</p>
              {row.backups.length ? (
                <div className="space-y-3">
                  {row.backups.map((backup) => (
                    <div key={backup.productId}>
                      <p className="text-sm">
                        {backup.title} <span className="text-ink/50">· achat {euroCents(backup.purchase)}</span>
                      </p>
                      {backup.note ? <p className="text-xs text-ink/60">{backup.note}</p> : null}
                      <SupplierLine k={backup.supplier} alibabaId={backup.productId} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink/70">{row.noBackup}</p>
              )}
            </div>
          </section>
        ))}
      </div>

      <h2 className="mt-12 font-serif text-3xl">Fournisseurs de la liste « concept »</h2>
      <p className="mt-2 text-sm text-ink/60">
        Les 14 fournisseurs proposés le 17/12 (
        <Link href="/admin/propositions" className="underline underline-offset-4">
          Propositions
        </Link>
        ).
      </p>
      <div className="mt-4 divide-y divide-sand border-y border-sand">
        {conceptAudit.map((item) => (
          <div key={item.supplier} className="py-4">
            <SupplierLine k={item.supplier} alibabaId={item.alibabaId} />
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-serif text-3xl">Écartés comme secours</h2>
      <ul className="mt-3 list-disc pl-5 text-sm text-ink/70">
        {rejectedBackups.map((item) => (
          <li key={item.name}>
            {item.name} : {item.reason}
          </li>
        ))}
      </ul>

      <h2 className="mt-12 font-serif text-3xl">À savoir sur les certificats</h2>
      <ul className="mt-3 max-w-3xl list-disc space-y-1 pl-5 text-sm text-ink/70">
        <li>
          Un seul fournisseur montre des essais au feu : Langfang Liu Tai (BS 5852 et BS 7177, normes britanniques pour sièges et matelas). Aucun
          autre n’affiche EN 597 (matelas) ni EN 1021 (sièges).
        </li>
        <li>
          Le marquage « CE » affiché par plusieurs vendeurs ne concerne pas un meuble sans électricité : ce n’est pas une preuve de qualité.
        </li>
        <li>
          Pour vendre en ligne dans l’UE, le règlement GPSR (depuis le 13/12/2024) demande un responsable établi dans l’UE et des informations de
          sécurité sur chaque produit. Seul Hebei Sensairunsi affiche un document GPSR.
        </li>
        <li>Avant une grosse commande, demandez au fournisseur ses rapports d’essai (feu, formaldéhyde, REACH) et des photos de l’emballage.</li>
      </ul>
    </div>
  );
}
