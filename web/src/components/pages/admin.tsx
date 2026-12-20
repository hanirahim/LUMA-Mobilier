"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { ReviewPhotos } from "@/components/review-photos";
import { useStore } from "@/components/store";
import { Button, Field } from "@/components/ui";
import {
  availabilityLabel,
  categoryLabel,
  euro,
  euroCents,
  formatDate,
  formatDateTime,
  orderStatusLabel,
  quoteStatusLabel,
  reviewStatusLabel,
} from "@/lib/format";
import type { Availability, Order, OrderStatus, QuoteStatus, ReviewStatus, SupplierOrder, SupplierOrderStatus, Warehouse } from "@/lib/types";

const nav = [
  ["Tableau de bord", "/admin"],
  ["Produits", "/admin/produits"],
  ["Propositions", "/admin/propositions"],
  ["Liens produits", "/admin/liens"],
  ["Catégories", "/admin/categories"],
  ["Prix et frais", "/admin/prix"],
  ["Comparaison", "/admin/comparaison"],
  ["Fournisseurs", "/admin/fournisseurs"],
  ["Fiabilité fournisseurs", "/admin/fiabilite"],
  ["Stocks", "/admin/stocks"],
  ["Commandes", "/admin/commandes"],
  ["Devis", "/admin/devis"],
  ["Clients", "/admin/clients"],
  ["Avis", "/admin/avis"],
  ["Promotions", "/admin/promotions"],
] as const;

export function AdminFrame({ children }: { children: React.ReactNode }) {
  const { admin, adminData, loginAdmin, logoutAdmin, refreshAdmin } = useStore();
  const pathname = usePathname();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (admin) void refreshAdmin();
  }, [admin, refreshAdmin]);

  if (!admin) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-6">
        <form
          className="w-full max-w-sm"
          onSubmit={async (event) => {
            event.preventDefault();
            const ok = await loginAdmin(password);
            setError(ok ? "" : "Ce mot de passe n'ouvre pas l'atelier.");
          }}
        >
          <Logo />
          <h1 className="mt-8 font-serif text-4xl">Espace atelier</h1>
          <p className="mt-3 text-sm font-light text-ink/65">Réservé à la maison LUMA.</p>
          <div className="mt-6">
            <Field label="Accès" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          {error ? <p className="mt-3 text-sm text-wood">{error}</p> : null}
          <Button type="submit" className="mt-5 w-full">
            Entrer
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory md:grid md:grid-cols-[15rem_1fr]">
      <aside className="border-b border-sand md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-5 md:block">
          <Logo compact />
          <button type="button" className="text-xs text-ink/50 md:mt-6" onClick={logoutAdmin}>
            Quitter
          </button>
        </div>
        <nav className="flex gap-2 overflow-auto px-4 pb-4 md:flex-col md:px-3">
          {nav.map(([label, href]) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`whitespace-nowrap rounded-full px-3 py-2 text-sm ${active ? "bg-ink text-ivory" : "hover:bg-sand/60"}`}>
                {label}
              </Link>
            );
          })}
          <Link href="/" className="whitespace-nowrap rounded-full px-3 py-2 text-sm text-ink/50">
            Voir le site
          </Link>
        </nav>
      </aside>
      <div className="min-w-0 px-5 py-8 md:px-10">
        {adminData ? children : <p className="font-serif text-3xl">Ouverture de l’atelier…</p>}
      </div>
    </div>
  );
}

export function AdminHome() {
  const { adminData, adminFetch, refreshAdmin, refreshCatalog, toast } = useStore();
  if (!adminData) return null;
  const openQuotes = adminData.quotes.filter((quote) => quote.status === "nouveau" || quote.status === "en_cours").length;
  const low = adminData.products.filter((product) => product.availability === "en_stock" && product.stock <= 2);
  const soldOrders = adminData.orders.filter((order) => order.status !== "annulee");
  const sales = new Map<string, { quantity: number; revenue: number; orders: Set<string> }>();
  for (const order of soldOrders) {
    for (const item of order.items) {
      const current = sales.get(item.productId) ?? { quantity: 0, revenue: 0, orders: new Set<string>() };
      current.quantity += item.quantity;
      current.revenue += item.unitPrice * item.quantity;
      current.orders.add(order.id);
      sales.set(item.productId, current);
    }
  }
  const stats: {
    id: string;
    name: string;
    category: string;
    quantity: number;
    revenue: number;
    orders: number;
    purchase: number | undefined;
    stock: number | null;
  }[] = adminData.products
    .map((product) => {
      const sold = sales.get(product.id);
      return {
        id: product.id,
        name: product.name,
        category: categoryLabel[product.category],
        quantity: sold?.quantity ?? 0,
        revenue: sold?.revenue ?? 0,
        orders: sold?.orders.size ?? 0,
        purchase: product.source?.purchase,
        stock: product.stock,
      };
    });
  const known = new Set(adminData.products.map((product) => product.id));
  for (const [productId, sold] of sales) {
    if (known.has(productId)) continue;
    const name = soldOrders.flatMap((order) => order.items).find((item) => item.productId === productId)?.name ?? "Pièce retirée";
    stats.push({
      id: productId,
      name,
      category: "Retirée du catalogue",
      quantity: sold.quantity,
      revenue: sold.revenue,
      orders: sold.orders.size,
      purchase: undefined,
      stock: null,
    });
  }
  stats.sort((a, b) => b.revenue - a.revenue || a.name.localeCompare(b.name, "fr"));
  const totals = stats.reduce(
    (sum, row) => ({
      quantity: sum.quantity + row.quantity,
      revenue: sum.revenue + row.revenue,
      purchase: sum.purchase + (row.purchase != null ? row.purchase * row.quantity : 0),
    }),
    { quantity: 0, revenue: 0, purchase: 0 },
  );
  const cards = [
    ["Produits", adminData.products.length],
    ["Commandes", adminData.orders.length],
    ["Devis ouverts", openQuotes],
    ["Clients", adminData.clients.length],
    ["Avis en attente", adminData.reviews.filter((review) => review.status === "en_attente").length],
  ] as const;

  return (
    <div>
      <h1 className="font-serif text-5xl">Tableau de bord</h1>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-[1.2rem] border border-sand bg-white p-5">
            <p className="text-sm text-ink/50">{label}</p>
            <p className="mt-2 font-serif text-4xl">{value}</p>
          </article>
        ))}
      </div>
      <AlibabaLink />
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Statistiques</h2>
        <p className="mt-2 text-sm font-light text-ink/60">Ventes des commandes confirmées. Les commandes annulées ne sont pas comptées. Le total du prix d’achat est le coût des pièces vendues.</p>
        <div className="mt-4 overflow-auto">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
              <tr>
                <th className="py-3 font-normal">Pièce</th>
                <th className="font-normal">Catégorie</th>
                <th className="font-normal">Commandes</th>
                <th className="font-normal">Vendues</th>
                <th className="font-normal">Chiffre d’affaires</th>
                <th className="font-normal">Prix d’achat</th>
                <th className="font-normal">Stock</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((row) => (
                <tr key={row.id} className="border-t border-sand">
                  <td className="py-3">{row.name}</td>
                  <td>{row.category}</td>
                  <td>{row.orders}</td>
                  <td>{row.quantity}</td>
                  <td>{euro(row.revenue)}</td>
                  <td className={row.purchase != null ? "font-medium text-red-700" : "text-ink/35"}>
                    {row.purchase != null ? euroCents(row.purchase) : "—"}
                  </td>
                  <td>{row.stock ?? "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-sand font-medium">
                <td className="py-3">Total</td>
                <td />
                <td>{soldOrders.length}</td>
                <td>{totals.quantity}</td>
                <td>{euro(totals.revenue)}</td>
                <td className="text-red-700">{euroCents(totals.purchase)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Stocks bas</h2>
        {low.length === 0 ? <p className="mt-3 text-sm text-ink/60">Rien à signaler.</p> : (
          <ul className="mt-3 space-y-2 text-sm">
            {low.map((product) => (
              <li key={product.id}>{product.name} · {product.stock}</li>
            ))}
          </ul>
        )}
      </section>
      <Button
        variant="ghost"
        className="mt-10"
        onClick={async () => {
          if (!window.confirm("Revenir aux données de démonstration ?")) return;
          const response = await adminFetch("/api/admin/reset", { method: "POST" });
          if (!response.ok) {
            toast("La réinitialisation n'a pas abouti.");
            return;
          }
          await refreshAdmin();
          await refreshCatalog();
          toast("Les données de démonstration sont de retour.");
        }}
      >
        Réinitialiser la démonstration
      </Button>
    </div>
  );
}

function AlibabaLink() {
  const { adminFetch, toast } = useStore();
  const [status, setStatus] = useState<{ configured: boolean; authorized: boolean; account?: string; autoOrder?: boolean } | null>(null);
  const [productId, setProductId] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [origin] = useState(() => (typeof window === "undefined" ? "" : window.location.origin));
  const [returned] = useState(() => (typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("alibaba") ?? ""));

  useEffect(() => {
    void adminFetch("/api/admin/alibaba")
      .then((response) => response.json())
      .then((data) => setStatus({ configured: Boolean(data.configured), authorized: Boolean(data.authorized), account: data.account, autoOrder: Boolean(data.autoOrder) }));
  }, [adminFetch]);

  async function connect() {
    const response = await adminFetch("/api/admin/alibaba/connect", { method: "POST", body: "{}" });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.url) window.location.href = data.url;
    else toast(data.error || "La connexion à Alibaba n’a pas pu démarrer.");
  }

  return (
    <section className="mt-10 rounded-[1.2rem] border border-sand bg-white p-5">
      <h2 className="font-serif text-3xl">Alibaba</h2>
      {returned ? (
        <p className={`mt-2 text-sm ${returned === "connecte" ? "text-ink" : "text-red-700"}`}>
          {returned === "connecte" ? "Compte Alibaba connecté." : "La connexion du compte Alibaba n’a pas abouti, réessayez."}
        </p>
      ) : null}
      <p className="mt-2 text-sm font-light text-ink/65">
        {status == null
          ? "Vérification de la connexion…"
          : !status.configured
            ? "Ajoutez ALIBABA_APP_KEY et ALIBABA_APP_SECRET dans Vercel (projet web, Environment Variables), puis redéployez. Les clés se trouvent dans votre application sur openapi.alibaba.com."
            : status.authorized
              ? `Compte Alibaba connecté${status.account ? ` (${status.account})` : ""} : stock et variantes vérifiés par l’API avant chaque commande. Commande automatique ${status.autoOrder ? "activée" : "désactivée (ALIBABA_AUTO_ORDER=1 pour l’activer)"}.`
              : "Les clés sont en place. Connectez maintenant le compte Alibaba de LUMA pour autoriser l’application."}
      </p>
      {status?.configured ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <Button type="button" variant={status.authorized ? "ghost" : undefined} onClick={() => void connect()}>
            {status.authorized ? "Reconnecter le compte Alibaba" : "Connecter le compte Alibaba"}
          </Button>
          {status.authorized ? (
            <button
              type="button"
              className="underline"
              onClick={async () => {
                await adminFetch("/api/admin/alibaba/disconnect", { method: "POST", body: "{}" });
                setStatus({ ...status, authorized: false, account: undefined });
              }}
            >
              Déconnecter
            </button>
          ) : null}
          <span className="text-xs text-ink/50">Adresse de retour à déclarer dans l’application Alibaba : {origin}/api/alibaba/callback</span>
        </div>
      ) : null}
      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setMessage("");
          const response = await adminFetch("/api/admin/alibaba", {
            method: "POST",
            body: JSON.stringify({ productId }),
          });
          const data = await response.json();
          setPending(false);
          const subject = data.result?.result_data?.title;
          setMessage(response.ok ? subject || "Fiche reçue." : data.error || "L'appel a échoué.");
        }}
      >
        <Field label="Identifiant produit" value={productId} onChange={(event) => setProductId(event.target.value)} className="min-w-64" />
        <Button type="submit" disabled={pending || !status?.configured}>
          {pending ? "Lecture…" : "Lire la fiche"}
        </Button>
      </form>
      {message ? <p className="mt-3 text-sm text-wood">{message}</p> : null}
      {status?.authorized ? <AlibabaSearch /> : null}
    </section>
  );
}

type SearchHit = { productId: string; title: string; price: string; url: string; image: string };

/** Keyword search with the Alibaba API: shows the products to pick from, nothing is added to the catalogue. */
function AlibabaSearch() {
  const { adminFetch } = useStore();
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [summary, setSummary] = useState("");
  const [pending, setPending] = useState(false);

  async function search(nextPage: number) {
    setPending(true);
    setSummary("");
    const response = await adminFetch("/api/admin/alibaba/search", {
      method: "POST",
      body: JSON.stringify({ keyword, page: nextPage, size: 30 }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setHits([]);
      setSummary(data.error || "La recherche a échoué.");
      return;
    }
    setPage(nextPage);
    setHits(data.products ?? []);
    setSummary(`${data.total ?? 0} résultats, page ${data.page ?? nextPage} sur ${data.pageCount || 1}`);
  }

  /** Every page of the search, as a CSV file (id, price, title, link) for the atelier to sort. */
  async function exportAll() {
    setPending(true);
    const all: SearchHit[] = [];
    let current = 1;
    let pages = 1;
    do {
      const response = await adminFetch("/api/admin/alibaba/search", {
        method: "POST",
        body: JSON.stringify({ keyword, page: current, size: 50 }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) break;
      all.push(...(data.products ?? []));
      pages = data.pageCount || 1;
      setSummary(`Export : page ${current} sur ${pages}…`);
      current += 1;
    } while (current <= pages);
    const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const lines = [["id", "prix_usd", "titre", "lien"].join(";"), ...all.map((hit) => [hit.productId, hit.price, hit.title, `https://www.alibaba.com/product-detail/x_${hit.productId}.html`].map(cell).join(";"))];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    link.download = `alibaba-${keyword.trim().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    setSummary(`${all.length} produits exportés.`);
    setPending(false);
  }

  return (
    <div className="mt-6 border-t border-ink/10 pt-4">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void search(1);
        }}
      >
        <Field label="Rechercher sur Alibaba" value={keyword} onChange={(event) => setKeyword(event.target.value)} className="min-w-64" />
        <Button type="submit" disabled={pending || !keyword.trim()}>
          {pending ? "Recherche…" : "Rechercher"}
        </Button>
        {hits.length ? (
          <Button type="button" variant="ghost" disabled={pending} onClick={() => void search(page + 1)}>
            Page suivante
          </Button>
        ) : null}
        {hits.length ? (
          <Button type="button" variant="ghost" disabled={pending} onClick={() => void exportAll()}>
            Tout exporter (CSV)
          </Button>
        ) : null}
      </form>
      {summary ? <p className="mt-3 text-sm text-ink/60">{summary}</p> : null}
      {hits.length ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hits.map((hit) => (
            <li key={hit.productId} className="flex gap-3 rounded border border-ink/10 p-2 text-sm">
              {hit.image ? <img src={hit.image} alt="" className="h-16 w-16 flex-none rounded object-cover" /> : null}
              <div className="min-w-0">
                <a href={hit.url} target="_blank" rel="noreferrer" className="line-clamp-2 underline">
                  {hit.title}
                </a>
                <p className="text-ink/60">
                  {hit.price ? `${hit.price} $` : "Prix non indiqué"} · n° {hit.productId}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function AdminProducts() {
  const { adminData, adminFetch, refreshAdmin, refreshCatalog, toast } = useStore();
  const router = useRouter();
  if (!adminData) return null;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl">Produits</h1>
        <div className="flex flex-wrap items-center gap-3">
          {adminData.products.length ? (
            <Button
              type="button"
              variant="ghost"
              onClick={async () => {
                const answer = window.prompt(
                  "Retirer toutes les pièces du catalogue, sauf la sélection de chaises et canapés tendance ? Une copie est gardée dans la base. Tapez VIDER pour confirmer.",
                );
                if (answer?.trim().toUpperCase() !== "VIDER") return;
                const response = await adminFetch("/api/admin/products/clear", {
                  method: "POST",
                  body: JSON.stringify({ confirm: "VIDER" }),
                });
                const data = await response.json();
                if (!response.ok) {
                  toast(data.error || "Le catalogue n'a pas été vidé.");
                  return;
                }
                await refreshAdmin();
                await refreshCatalog();
                toast(`${data.count} pièces retirées. Copie : ${data.backup}`);
              }}
            >
              Vider le catalogue
            </Button>
          ) : null}
          <Button href="/admin/produits/nouveau">Ajouter une pièce</Button>
        </div>
      </div>
      <div className="mt-8 overflow-auto">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
            <tr>
              <th className="py-3 font-normal">Pièce</th>
              <th className="font-normal">Fournisseur</th>
              <th className="font-normal">Catégorie</th>
              <th className="font-normal">Prix</th>
              <th className="font-normal">Prix d’achat</th>
              <th className="font-normal">Stock</th>
              <th className="font-normal">Disponibilité</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {adminData.products.map((product) => (
              <tr key={product.id} className="border-t border-sand">
                <td className="py-3">{product.name}</td>
                <td>{product.source?.supplier?.name ?? "—"}</td>
                <td>{categoryLabel[product.category]}</td>
                <td className="font-medium text-red-700">{euro(product.price)}</td>
                <td className={product.source?.purchase != null || product.source?.wholesale ? "font-medium text-red-700" : "text-ink/35"}>
                  {product.source?.purchase != null ? euroCents(product.source.purchase) : (product.source?.wholesale ?? "—")}
                </td>
                <td>{product.stock}</td>
                <td>{availabilityLabel[product.availability]}</td>
                <td className="space-x-3 text-right">
                  <button type="button" className="underline-offset-4 hover:underline" onClick={() => router.push(`/admin/produits/${product.id}`)}>
                    Modifier
                  </button>
                  <button
                    type="button"
                    className="text-ink/50"
                    onClick={async () => {
                      if (!window.confirm(`Retirer ${product.name} du catalogue ?`)) return;
                      const response = await adminFetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
                      if (!response.ok) {
                        toast("La suppression n'a pas abouti.");
                        return;
                      }
                      await refreshAdmin();
                      await refreshCatalog();
                    }}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCategories() {
  const { adminData, adminFetch, refreshAdmin, refreshCatalog, toast } = useStore();
  const [drafts, setDrafts] = useState(adminData?.categories ?? []);
  const [source, setSource] = useState(adminData);
  if (adminData && adminData !== source) {
    setSource(adminData);
    setDrafts(adminData.categories);
  }
  if (!adminData) return null;
  return (
    <div>
      <h1 className="font-serif text-5xl">Catégories</h1>
      <div className="mt-8 grid gap-6">
        {drafts.map((category) => (
          <form
            key={category.id}
            className="rounded-[1.3rem] border border-sand p-5"
            onSubmit={async (event) => {
              event.preventDefault();
              const response = await adminFetch(`/api/admin/categories/${category.id}`, {
                method: "PATCH",
                body: JSON.stringify(category),
              });
              if (!response.ok) {
                toast("La catégorie n'a pas été enregistrée.");
                return;
              }
              await refreshAdmin();
              await refreshCatalog();
              toast(`${category.name} est à jour.`);
            }}
          >
            <h2 className="font-serif text-3xl">{category.name}</h2>
            <div className="mt-4 grid gap-3">
              <Field
                label="Accroche"
                value={category.tagline}
                onChange={(event) =>
                  setDrafts((current) => current.map((item) => (item.id === category.id ? { ...item, tagline: event.target.value } : item)))
                }
              />
              <Field
                label="Texte"
                value={category.description}
                onChange={(event) =>
                  setDrafts((current) => current.map((item) => (item.id === category.id ? { ...item, description: event.target.value } : item)))
                }
              />
              <Field
                label="Photo"
                value={category.image}
                onChange={(event) =>
                  setDrafts((current) => current.map((item) => (item.id === category.id ? { ...item, image: event.target.value } : item)))
                }
              />
            </div>
            <Button type="submit" className="mt-4">
              Enregistrer
            </Button>
          </form>
        ))}
      </div>
    </div>
  );
}

export function AdminStocks() {
  const { adminData, adminFetch, refreshAdmin, refreshCatalog } = useStore();
  if (!adminData) return null;
  async function save(id: string, stock: number, availability: Availability) {
    await adminFetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ stock, availability }),
    });
    await refreshAdmin();
    await refreshCatalog();
  }
  return (
    <div>
      <h1 className="font-serif text-5xl">Stocks et disponibilités</h1>
      <div className="mt-8 overflow-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
            <tr>
              <th className="py-3 font-normal">Pièce</th>
              <th className="font-normal">Prix</th>
              <th className="font-normal">Prix d’achat</th>
              <th className="font-normal">Stock</th>
              <th className="font-normal">Disponibilité</th>
            </tr>
          </thead>
          <tbody>
            {adminData.products.map((product) => (
              <tr key={product.id} className="border-t border-sand">
                <td className="py-3">{product.name}</td>
                <td className="font-medium text-red-700">{euro(product.price)}</td>
                <td className={product.source?.purchase != null || product.source?.wholesale ? "font-medium text-red-700" : "text-ink/35"}>
                  {product.source?.purchase != null ? euroCents(product.source.purchase) : (product.source?.wholesale ?? "—")}
                </td>
                <td>
                  <input
                    type="number"
                    min={0}
                    defaultValue={product.stock}
                    className="h-10 w-20 rounded-xl border border-sand px-2"
                    onBlur={(event) => save(product.id, Number(event.target.value), product.availability)}
                  />
                </td>
                <td>
                  <select
                    defaultValue={product.availability}
                    className="h-10 rounded-xl border border-sand bg-white px-2"
                    onChange={(event) => save(product.id, product.stock, event.target.value as Availability)}
                  >
                    {Object.entries(availabilityLabel).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusSelect<T extends string>({ value, options, onChange }: { value: T; options: Record<string, string>; onChange: (value: T) => void }) {
  return (
    <select value={value} className="h-10 rounded-xl border border-sand bg-white px-2 text-sm" onChange={(event) => onChange(event.target.value as T)}>
      {Object.entries(options).map(([id, label]) => (
        <option key={id} value={id}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function AdminOrders() {
  const data = useStore().adminData;
  const change = useStatus("orders");
  if (!data) return null;
  return (
    <RecordList title="Commandes">
      <WarehouseForm value={data.settings?.warehouse} />
      {data.orders.map((order) => (
        <article key={order.id} className="rounded-[1.2rem] border border-sand p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-serif text-2xl">{order.customer.firstName} {order.customer.lastName}</p>
              <p className="text-sm text-ink/55">{formatDateTime(order.createdAt)} · <span className="font-medium text-red-700">{euro(order.total)}</span></p>
            </div>
            <StatusSelect<OrderStatus> value={order.status} options={orderStatusLabel} onChange={(status) => change(order.id, status)} />
          </div>
          <p className="mt-3 text-sm">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
          <p className="mt-1 text-sm text-ink/60">{order.delivery.line1}, {order.delivery.postalCode} {order.delivery.city}</p>
          <p className="mt-1 text-sm text-ink/60">
            {order.payment?.status === "payee" ? "Payée en ligne" : order.paymentLabel ?? "Règlement à convenir"}
            {order.pushToken ? " · notifications activées sur le téléphone du client" : ""}
          </p>
          <TrackingField orderId={order.id} value={order.tracking ?? ""} />
          <SupplierPanel order={order} />
        </article>
      ))}
    </RecordList>
  );
}

export function AdminRentals() {
  return (
    <div>
      <h1 className="font-serif text-5xl">Mobilier</h1>
      <p className="mt-4 max-w-lg font-light text-ink/70">LUMA vend uniquement du mobilier neuf.</p>
    </div>
  );
}

export function AdminReservations() {
  return (
    <div>
      <h1 className="font-serif text-5xl">Mobilier</h1>
      <p className="mt-4 max-w-lg font-light text-ink/70">LUMA vend uniquement du mobilier neuf.</p>
    </div>
  );
}

export function AdminQuotes() {
  const data = useStore().adminData;
  const change = useStatus("quotes");
  if (!data) return null;
  return (
    <RecordList title="Devis">
      {data.quotes.map((quote) => (
        <article key={quote.id} className="rounded-[1.2rem] border border-sand p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-serif text-2xl">{quote.firstName} {quote.lastName}</p>
              <p className="text-sm text-ink/55">{quote.email} · {quote.phone}{quote.company ? ` · ${quote.company}` : ""}</p>
            </div>
            <StatusSelect<QuoteStatus> value={quote.status} options={quoteStatusLabel} onChange={(status) => change(quote.id, status)} />
          </div>
          <p className="mt-3 text-sm">{quote.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
          <p className="mt-1 text-sm text-ink/60">{quote.address}{quote.desiredDate ? ` · souhaité le ${formatDate(quote.desiredDate)}` : ""}</p>
          {quote.message ? <p className="mt-2 text-sm font-light">{quote.message}</p> : null}
        </article>
      ))}
    </RecordList>
  );
}

export function AdminClients() {
  const data = useStore().adminData;
  if (!data) return null;
  return (
    <div>
      <h1 className="font-serif text-5xl">Clients</h1>
      <div className="mt-8 overflow-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
            <tr>
              <th className="py-3 font-normal">Nom</th>
              <th className="font-normal">E-mail</th>
              <th className="font-normal">Téléphone</th>
              <th className="font-normal">Commandes</th>
              <th className="font-normal">Devis</th>
            </tr>
          </thead>
          <tbody>
            {data.clients.map((client) => (
              <tr key={client.email} className="border-t border-sand">
                <td className="py-3">{client.firstName} {client.lastName}{client.company ? ` · ${client.company}` : ""}</td>
                <td>{client.email}</td>
                <td>{client.phone}</td>
                <td>{client.orders}</td>
                <td>{client.quotes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminReviews() {
  const { adminData, adminFetch, refreshAdmin, refreshCatalog } = useStore();
  const change = useStatus("reviews");
  if (!adminData) return null;
  return (
    <RecordList title="Avis">
      {adminData.reviews.map((review) => (
        <article key={review.id} className="rounded-[1.2rem] border border-sand p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-serif text-2xl">{review.author}{review.city ? ` · ${review.city}` : ""} · {review.rating}/5</p>
            <StatusSelect<ReviewStatus> value={review.status} options={reviewStatusLabel} onChange={(status) => change(review.id, status)} />
          </div>
          <p className="mt-3 font-light">{review.text}</p>
          <ReviewPhotos photos={review.photos} />
          <button
            type="button"
            className="mt-3 text-sm text-ink/50"
            onClick={async () => {
              await adminFetch(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
              await refreshAdmin();
              await refreshCatalog();
            }}
          >
            Supprimer
          </button>
        </article>
      ))}
    </RecordList>
  );
}

export function AdminPromotions() {
  const { adminData, adminFetch, refreshAdmin, toast } = useStore();
  const [form, setForm] = useState({ code: "", label: "", percent: 10 });
  if (!adminData) return null;
  return (
    <div>
      <h1 className="font-serif text-5xl">Promotions</h1>
      <form
        className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3"
        onSubmit={async (event) => {
          event.preventDefault();
          const response = await adminFetch("/api/admin/promotions", { method: "POST", body: JSON.stringify({ ...form, active: true }) });
          const data = await response.json();
          if (!response.ok) {
            toast(data.error || "La promotion n'a pas été créée.");
            return;
          }
          setForm({ code: "", label: "", percent: 10 });
          await refreshAdmin();
        }}
      >
        <Field label="Code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required />
        <Field label="Intitulé" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} required />
        <Field label="Remise %" type="number" min={1} max={80} value={form.percent} onChange={(event) => setForm({ ...form, percent: Number(event.target.value) })} />
        <Button type="submit" className="sm:col-span-3 w-fit">Créer</Button>
      </form>
      <ul className="mt-8 space-y-3">
        {adminData.promotions.map((promotion) => (
          <li key={promotion.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[1.2rem] border border-sand px-4 py-3 text-sm">
            <span>{promotion.code} · {promotion.label} · {promotion.percent} %</span>
            <span className="flex gap-3">
              <button
                type="button"
                onClick={async () => {
                  await adminFetch(`/api/admin/promotions/${promotion.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ ...promotion, active: !promotion.active }),
                  });
                  await refreshAdmin();
                }}
              >
                {promotion.active ? "Désactiver" : "Activer"}
              </button>
              <button
                type="button"
                className="text-ink/50"
                onClick={async () => {
                  await adminFetch(`/api/admin/promotions/${promotion.id}`, { method: "DELETE" });
                  await refreshAdmin();
                }}
              >
                Supprimer
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const supplierStatusLabel: Record<SupplierOrderStatus, string> = {
  a_commander: "À commander",
  commandee: "Commandée sur Alibaba",
  payee: "Payée au fournisseur",
  expediee: "Expédiée par le fournisseur",
  recue_entrepot: "Reçue à l’entrepôt (Chine)",
  probleme: "Problème",
  annulee: "Annulée",
};

const checkStateLabel = {
  verifie: "Vérifiée sur Alibaba",
  bloque: "Indisponible",
  non_verifie: "Non vérifiée",
  sans_fournisseur: "Stock LUMA",
} as const;

/**
 * Supplier side of a customer's order: the check made on Alibaba before the order was accepted,
 * then one supplier order per supplier to pass on Alibaba and follow up to the carrier's warehouse.
 */
function SupplierPanel({ order }: { order: Order }) {
  const { adminFetch, refreshAdmin, toast } = useStore();
  const [busy, setBusy] = useState("");
  const check = order.supplierCheck;
  const suppliers = order.supplierOrders ?? [];
  if (!check && !suppliers.length) {
    return (
      <div className="mt-4 rounded-2xl bg-sand/30 p-4 text-sm">
        <p className="text-ink/60">Commande passée avant la vérification Alibaba.</p>
        <button type="button" className="mt-2 underline" disabled={Boolean(busy)} onClick={() => void recheck()}>
          {busy === "check" ? "Vérification…" : "Vérifier sur Alibaba et préparer les commandes fournisseur"}
        </button>
      </div>
    );
  }

  async function call(path: string, init: RequestInit, label: string) {
    setBusy(label);
    try {
      const response = await adminFetch(path, init);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "L’action n’a pas abouti.");
      await refreshAdmin();
      return data;
    } catch (error) {
      toast(error instanceof Error ? error.message : "L’action n’a pas abouti.");
    } finally {
      setBusy("");
    }
  }

  async function recheck() {
    await call(`/api/admin/orders/${order.id}/supplier-check`, { method: "POST", body: "{}" }, "check");
  }

  const paid = order.payment?.status === "payee";
  return (
    <div className="mt-4 space-y-3 rounded-2xl bg-sand/30 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Fournisseurs</p>
        <div className="flex flex-wrap gap-3 text-xs">
          {!paid ? (
            <button type="button" className="underline" disabled={Boolean(busy)} onClick={() => void call(`/api/admin/orders/${order.id}`, { method: "PATCH", body: JSON.stringify({ paymentReceived: true }) }, "pay")}>
              Paiement du client reçu
            </button>
          ) : (
            <span className="text-ink/55">Client payé</span>
          )}
          <button type="button" className="underline" disabled={Boolean(busy)} onClick={() => void recheck()}>
            {busy === "check" ? "Vérification…" : "Revérifier sur Alibaba"}
          </button>
        </div>
      </div>
      {check ? (
        <ul className="space-y-1">
          {check.lines.map((line) => (
            <li key={`${line.productId}-${line.color}`}>
              <span className={line.state === "bloque" ? "text-red-700" : line.state === "non_verifie" ? "text-wood" : ""}>
                {checkStateLabel[line.state]}
              </span>
              {" · "}
              {line.name} ({line.color}) × {line.quantity}
              {line.supplier?.stock !== undefined ? ` · stock fournisseur ${line.supplier.stock >= 999999 ? "illimité" : line.supplier.stock}` : ""}
              {line.supplier?.leadDays ? ` · ${line.supplier.leadDays} j de fabrication` : ""}
              {line.issues.map((issue) => (
                <span key={issue.message} className={`block text-xs ${issue.level === "blocking" ? "text-red-700" : "text-ink/60"}`}>• {issue.message}</span>
              ))}
            </li>
          ))}
          <li className="text-xs text-ink/45">Vérifiée le {formatDateTime(check.checkedAt)}</li>
        </ul>
      ) : null}
      {suppliers.map((supplierOrder) => (
        <SupplierOrderCard key={supplierOrder.id} order={order} supplierOrder={supplierOrder} busy={busy} call={call} />
      ))}
    </div>
  );
}

function SupplierOrderCard({
  order,
  supplierOrder,
  busy,
  call,
}: {
  order: Order;
  supplierOrder: SupplierOrder;
  busy: string;
  call: (path: string, init: RequestInit, label: string) => Promise<unknown>;
}) {
  const { adminData } = useStore();
  const [alibabaOrderId, setAlibabaOrderId] = useState(supplierOrder.alibabaOrderId ?? "");
  const [tracking, setTracking] = useState(supplierOrder.tracking ?? "");
  const cost = supplierOrder.lines.reduce((sum, line) => sum + (line.unitCost ?? 0) * line.quantity, 0);
  const patch = (fields: Record<string, string>, label: string) =>
    call(`/api/admin/orders/${order.id}`, { method: "PATCH", body: JSON.stringify({ supplierOrder: { id: supplierOrder.id, ...fields } }) }, label);
  const warehouse = adminData?.settings?.warehouse;
  return (
    <div className="rounded-xl border border-sand bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>
          <span className="font-medium">{supplierOrder.supplier}</span>
          {supplierOrder.storeUrl ? (
            <a href={supplierOrder.storeUrl} target="_blank" rel="noreferrer" className="ml-2 text-xs underline">boutique</a>
          ) : null}
          {cost ? <span className="ml-2 text-xs text-ink/55">≈ {euroCents(cost)} hors transport</span> : null}
        </p>
        <select
          value={supplierOrder.status}
          disabled={Boolean(busy)}
          onChange={(event) => void patch({ status: event.target.value }, supplierOrder.id)}
          className="h-9 rounded-full border border-sand bg-white px-3 text-xs"
        >
          {Object.entries(supplierStatusLabel).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
      </div>
      <ol className="mt-2 space-y-2">
        {supplierOrder.lines.map((line) => (
          <li key={`${line.productId}-${line.color}`} className="flex gap-3">
            {line.variantImage ? <img src={line.variantImage} alt="" className="h-12 w-12 rounded object-cover" /> : null}
            <span>
              <a href={line.url} target="_blank" rel="noreferrer" className="underline">{line.name}</a> · {line.color}
              <span className="block text-xs text-ink/60">
                Variante Alibaba : {line.variant ?? "à choisir"}{line.skuId ? ` (SKU ${line.skuId})` : ""} · quantité {line.quantity}
                {line.unitCost ? ` · ${euroCents(line.unitCost)} / pièce` : ""}
              </span>
            </span>
          </li>
        ))}
      </ol>
      {supplierOrder.status === "a_commander" ? (
        <p className="mt-2 text-xs text-ink/60">
          À faire : ouvrir chaque fiche, choisir la variante et la quantité, livrer à {warehouse?.address ? `l’entrepôt du transporteur (${warehouse.city})` : "l’entrepôt du transporteur (adresse à renseigner plus haut)"}
          {warehouse?.mark ? `, marque colis « ${warehouse.mark} · ${order.id} »` : `, référence ${order.id}`}, puis saisir le n° de commande Alibaba.
        </p>
      ) : null}
      {supplierOrder.note ? <p className="mt-2 text-xs text-wood">{supplierOrder.note}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <input value={alibabaOrderId} onChange={(event) => setAlibabaOrderId(event.target.value)} placeholder="N° de commande Alibaba" className="h-9 rounded-full border border-sand px-3" />
        <input value={tracking} onChange={(event) => setTracking(event.target.value)} placeholder="Suivi vers l’entrepôt" className="h-9 rounded-full border border-sand px-3" />
        <button type="button" className="underline" disabled={Boolean(busy)} onClick={() => void patch({ alibabaOrderId, tracking }, supplierOrder.id)}>
          Enregistrer
        </button>
        {supplierOrder.status === "a_commander" ? (
          <button
            type="button"
            className="underline"
            disabled={Boolean(busy)}
            onClick={() => void call(`/api/admin/orders/${order.id}/supplier-order`, { method: "POST", body: JSON.stringify({ supplierOrderId: supplierOrder.id }) }, supplierOrder.id)}
          >
            Commander via l’API Alibaba
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** The carrier's warehouse in China, where every supplier delivers. */
function WarehouseForm({ value }: { value?: Warehouse }) {
  const { adminFetch, refreshAdmin, toast } = useStore();
  const empty: Warehouse = { contact: "", phone: "", address: "", city: "", province: "", zip: "", country: "China", mark: "" };
  const [form, setForm] = useState<Warehouse>(value ?? empty);
  const [open, setOpen] = useState(!value?.address);
  const fields: [keyof Warehouse, string][] = [
    ["contact", "Contact"],
    ["phone", "Téléphone"],
    ["address", "Adresse"],
    ["city", "Ville"],
    ["province", "Province"],
    ["zip", "Code postal"],
    ["country", "Pays"],
    ["mark", "Marque colis / code client"],
  ];
  return (
    <section className="rounded-[1.2rem] border border-sand p-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>
          <span className="font-medium">Entrepôt du transporteur en Chine</span>
          <span className="ml-2 text-ink/55">{value?.address ? `${value.address}, ${value.city}` : "adresse à renseigner"}</span>
        </p>
        <button type="button" className="underline" onClick={() => setOpen((current) => !current)}>{open ? "Fermer" : "Modifier"}</button>
      </div>
      {open ? (
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            const response = await adminFetch("/api/admin/settings", { method: "POST", body: JSON.stringify({ warehouse: form }) });
            if (!response.ok) toast("L’adresse n’a pas été enregistrée.");
            else {
              await refreshAdmin();
              setOpen(false);
            }
          }}
        >
          {fields.map(([key, label]) => (
            <Field key={key} label={label} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} />
          ))}
          <Button type="submit" className="sm:col-span-2">Enregistrer l’entrepôt</Button>
        </form>
      ) : null}
    </section>
  );
}

function RecordList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-serif text-5xl">{title}</h1>
      <div className="mt-8 space-y-4">{children}</div>
    </div>
  );
}

/** Carrier tracking number, shown to the customer in the app. */
function TrackingField({ orderId, value }: { orderId: string; value: string }) {
  const { adminFetch, refreshAdmin } = useStore();
  const [tracking, setTracking] = useState(value);
  return (
    <form
      className="mt-3 flex flex-wrap items-center gap-2 text-sm"
      onSubmit={async (event) => {
        event.preventDefault();
        await adminFetch(`/api/admin/orders/${orderId}`, { method: "PATCH", body: JSON.stringify({ tracking }) });
        await refreshAdmin();
      }}
    >
      <input
        value={tracking}
        onChange={(event) => setTracking(event.target.value)}
        placeholder="N° de suivi du transporteur"
        className="h-9 rounded-full border border-sand px-3"
      />
      <button type="submit" className="underline-offset-4 hover:underline">Enregistrer</button>
    </form>
  );
}

function useStatus(resource: string) {
  const { adminFetch, refreshAdmin } = useStore();
  return async (id: string, status: string) => {
    await adminFetch(`/api/admin/${resource}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await refreshAdmin();
  };
}

/** Every piece with its page on the site and its Alibaba listing, to check or reorder quickly. */
export function AdminLinks() {
  const { adminData, toast } = useStore();
  const [query, setQuery] = useState("");
  if (!adminData) return null;
  // The list is only shown in the browser, once the atelier is open.
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const rows = adminData.products
    .filter((product) => `${product.name} ${product.source?.supplier?.name ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()))
    .map((product) => ({
      product,
      site: `${origin}/produit/${product.slug}`,
      alibaba: product.source?.url ?? "",
    }));
  const csv = [
    ["Pièce", "Catégorie", "Prix", "Fournisseur", "Lien du site", "Lien Alibaba"],
    ...rows.map(({ product, site, alibaba }) => [product.name, categoryLabel[product.category], String(product.price), product.source?.supplier?.name ?? "", site, alibaba]),
  ]
    .map((line) => line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(";"))
    .join("\n");

  async function copy(text: string, message: string) {
    await navigator.clipboard.writeText(text);
    toast(message);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl">Liens produits</h1>
          <p className="mt-2 text-sm text-ink/60">
            {rows.length} pièce{rows.length > 1 ? "s" : ""}, avec la page du site et la fiche Alibaba. Cette liste reste dans l’atelier, les clients ne la voient pas.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
              const link = document.createElement("a");
              link.href = URL.createObjectURL(blob);
              link.download = "luma-liens-produits.csv";
              link.click();
              URL.revokeObjectURL(link.href);
            }}
          >
            Télécharger (Excel)
          </Button>
          <Button type="button" onClick={() => void copy(rows.map(({ product, site, alibaba }) => `${product.name}\n${site}\n${alibaba || "Pas de lien Alibaba"}`).join("\n\n"), "La liste est copiée.")}>
            Copier toute la liste
          </Button>
        </div>
      </div>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Chercher une pièce ou un fournisseur…"
        className="mt-6 h-11 w-full max-w-md rounded-full border border-sand bg-white px-5 text-sm outline-none focus:border-wood"
      />
      <div className="mt-6 overflow-auto">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-ink/45">
            <tr>
              <th className="py-3 font-normal">Pièce</th>
              <th className="font-normal">Fournisseur</th>
              <th className="font-normal">Lien du site</th>
              <th className="font-normal">Lien Alibaba</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ product, site, alibaba }) => (
              <tr key={product.id} className="border-t border-sand align-middle">
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    {product.images[0] ? <img src={product.images[0]} alt="" className="h-12 w-12 rounded-lg bg-white object-cover" /> : null}
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-xs text-ink/50">{categoryLabel[product.category]} · {euro(product.price)}</p>
                    </div>
                  </div>
                </td>
                <td className="pr-4 text-ink/70">{product.source?.supplier?.name ?? "—"}</td>
                <td className="pr-4">
                  <div className="flex items-center gap-3">
                    <a href={site} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">Ouvrir</a>
                    <button type="button" className="text-ink/50 hover:text-ink" onClick={() => void copy(site, "Lien du site copié.")}>Copier</button>
                  </div>
                </td>
                <td>
                  {alibaba ? (
                    <div className="flex items-center gap-3">
                      <a href={alibaba} target="_blank" rel="noreferrer noopener" className="text-[#c4581c] underline-offset-4 hover:underline">Ouvrir sur Alibaba</a>
                      <button type="button" className="text-ink/50 hover:text-ink" onClick={() => void copy(alibaba, "Lien Alibaba copié.")}>Copier</button>
                    </div>
                  ) : (
                    <span className="text-ink/35">Pas de lien</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
