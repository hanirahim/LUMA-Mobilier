"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store";
import { Container, Eyebrow, Select } from "@/components/ui";
import { categoriesInUse, categoryIntro, collectionOf, collections, colorFamilies, familiesOf } from "@/lib/catalog";
import { categoryLabel, cx } from "@/lib/format";
import { ratingOf } from "@/lib/world";
import type { CategoryId, Product } from "@/lib/types";

const prices = [
  { id: "", label: "Tous les prix" },
  { id: "0-300", label: "Moins de 300 €" },
  { id: "300-500", label: "300 à 500 €" },
  { id: "500-1000", label: "500 à 1 000 €" },
  { id: "1000+", label: "1 000 € et plus" },
];

type Filters = { q: string; category: string; collection: string; price: string; color: string; material: string; novelty: string; best: string };

export function Catalogue() {
  const { products, reviews } = useStore();
  const params = useSearchParams();
  const router = useRouter();

  const filters: Filters = {
    q: params.get("q") ?? "",
    category: params.get("categorie") ?? "",
    collection: params.get("collection") ?? "",
    price: params.get("prix") ?? "",
    color: params.get("couleur") ?? "",
    material: params.get("matiere") ?? "",
    novelty: params.get("nouveaute") ?? "",
    best: params.get("bestseller") ?? "",
  };
  const sort = params.get("tri") ?? "";

  const departments = categoriesInUse(products);
  const materials = [...new Set(products.flatMap((product) => product.materials))].sort((a, b) => a.localeCompare(b, "fr"));
  const collection = collections.find((item) => item.id === filters.collection);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.replace(query ? `/catalogue?${query}` : "/catalogue", { scroll: false });
  }

  // The department tabs count what the other filters leave.
  const withoutCategory = products.filter((product) => matches(product, { ...filters, category: "" }));
  let list = withoutCategory.filter((product) => !filters.category || product.category === filters.category);
  if (sort === "prix-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "prix-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "nouveautes") list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
  if (sort === "meilleures-ventes") list = [...list].sort((a, b) => Number(b.popular) - Number(a.popular));
  if (sort === "avis") {
    list = [...list].sort((a, b) => ratingOf(reviews.filter((review) => review.productId === b.id)) - ratingOf(reviews.filter((review) => review.productId === a.id)));
  }

  const title = filters.category ? categoryLabel[filters.category as CategoryId] : collection ? collection.name : "La boutique";
  const intro = filters.category
    ? categoryIntro[filters.category as CategoryId]
    : collection
      ? collection.description
      : "Chaque pièce est rangée dans son rayon. Choisissez un rayon, une collection ou une couleur.";
  const narrowed = Boolean(filters.q || filters.color || filters.material || filters.price || filters.novelty || filters.best);
  // Without a department chosen, the shop is shown department by department.
  const grouped = !filters.category && !sort;

  return (
    <Container className="py-12 md:py-16">
      <Eyebrow>{collection && !filters.category ? "Collection" : "Boutique LUMA"}</Eyebrow>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl md:text-6xl">{title}</h1>
        <p className="text-sm text-ink/60">
          {list.length} pièce{list.length > 1 ? "s" : ""}
        </p>
      </div>
      <p className="mt-4 max-w-2xl font-light text-ink/70">{intro}</p>

      <nav aria-label="Rayons" className="mt-10 flex flex-wrap gap-2 border-b border-sand pb-5">
        <Tab active={!filters.category} onClick={() => setParam("categorie", "")} count={withoutCategory.length}>
          Tout
        </Tab>
        {departments.map((id) => (
          <Tab
            key={id}
            active={filters.category === id}
            onClick={() => setParam("categorie", id)}
            count={withoutCategory.filter((product) => product.category === id).length}
          >
            {categoryLabel[id]}
          </Tab>
        ))}
      </nav>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Collections</span>
        {collections.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setParam("collection", filters.collection === item.id ? "" : item.id)}
            aria-pressed={filters.collection === item.id}
            className={cx(
              "rounded-full border px-4 py-1.5 text-sm transition",
              filters.collection === item.id ? "border-wood bg-wood text-ivory" : "border-sand hover:border-wood",
            )}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <label>
          <span className="mb-2 block text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Recherche</span>
          <input
            value={filters.q}
            onChange={(event) => setParam("q", event.target.value)}
            placeholder="Velours, rotin, canapé d'angle…"
            className="h-12 w-full rounded-2xl border border-sand bg-white px-4 text-sm outline-none focus:border-wood"
          />
        </label>
        <Select label="Matière" value={filters.material} onChange={(event) => setParam("matiere", event.target.value)}>
          <option value="">Toutes</option>
          {materials.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
        <Select label="Prix" value={filters.price} onChange={(event) => setParam("prix", event.target.value)}>
          {prices.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </Select>
        <Select label="Trier" value={sort} onChange={(event) => setParam("tri", event.target.value)}>
          <option value="">Par rayon</option>
          <option value="meilleures-ventes">Meilleures ventes</option>
          <option value="nouveautes">Nouveautés</option>
          <option value="prix-asc">Prix croissant</option>
          <option value="prix-desc">Prix décroissant</option>
          <option value="avis">Avis</option>
        </Select>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Couleurs</span>
        {colorFamilies.map((family) => (
          <button
            key={family.id}
            type="button"
            onClick={() => setParam("couleur", filters.color === family.id ? "" : family.id)}
            aria-pressed={filters.color === family.id}
            className={cx(
              "flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-sm transition",
              filters.color === family.id ? "border-ink" : "border-sand hover:border-wood",
            )}
          >
            <span className="h-6 w-6 rounded-full border border-ink/10" style={{ background: family.swatch }} />
            {family.label}
          </button>
        ))}
        {narrowed || filters.collection ? (
          <button type="button" className="ml-auto text-sm underline underline-offset-4" onClick={() => router.replace(filters.category ? `/catalogue?categorie=${filters.category}` : "/catalogue")}>
            Effacer les filtres
          </button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-4xl">Aucune pièce ne correspond.</p>
          <button type="button" className="mt-4 text-sm underline" onClick={() => router.replace("/catalogue")}>
            Effacer les filtres
          </button>
        </div>
      ) : grouped ? (
        departments
          .map((id) => ({ id, items: list.filter((product) => product.category === id) }))
          .filter((section) => section.items.length)
          .map((section, sectionIndex) => (
            <section key={section.id} className="mt-16">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-sand pb-4">
                <div>
                  <h2 className="font-serif text-4xl">{categoryLabel[section.id]}</h2>
                  <p className="mt-1 text-sm font-light text-ink/65">{categoryIntro[section.id]}</p>
                </div>
                <button type="button" onClick={() => setParam("categorie", section.id)} className="text-sm underline-offset-4 hover:underline">
                  {section.items.length} pièce{section.items.length > 1 ? "s" : ""} · Voir le rayon
                </button>
              </div>
              <Grid products={section.items} eager={sectionIndex === 0} />
            </section>
          ))
      ) : (
        <Grid products={list} eager />
      )}

      {!filters.category && !filters.collection ? (
        <section className="mt-24 grid gap-4 md:grid-cols-3">
          {collections.map((item) => (
            <Link key={item.id} href={`/collections/${item.id}`} className="rounded-[1.4rem] border border-sand p-6 transition hover:border-wood">
              <p className="text-[0.72rem] uppercase tracking-[0.16em] text-wood">Collection</p>
              <p className="mt-2 font-serif text-3xl">{item.name}</p>
              <p className="mt-2 text-sm font-light text-ink/65">{item.line}</p>
            </Link>
          ))}
        </section>
      ) : null}
    </Container>
  );
}

function Grid({ products, eager }: { products: Product[]; eager: boolean }) {
  return (
    <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} eager={eager && index < 3} />
      ))}
    </div>
  );
}

function Tab({ active, onClick, count, children }: { active: boolean; onClick: () => void; count: number; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "rounded-full px-5 py-2.5 text-sm transition",
        active ? "bg-ink text-ivory" : "bg-sand/50 text-ink hover:bg-sand",
      )}
    >
      {children} <span className={active ? "text-ivory/60" : "text-ink/45"}>{count}</span>
    </button>
  );
}

function matches(product: Product, filters: Filters) {
  const haystack = `${product.name} ${product.description} ${product.materials.join(" ")} ${categoryLabel[product.category]} ${product.colors.map((item) => item.name).join(" ")}`.toLowerCase();
  if (filters.q && !haystack.includes(filters.q.trim().toLowerCase())) return false;
  if (filters.category && product.category !== filters.category) return false;
  if (filters.collection && collectionOf(product) !== filters.collection) return false;
  if (filters.color && !familiesOf(product).includes(filters.color as never)) return false;
  if (filters.material && !product.materials.includes(filters.material)) return false;
  if (filters.novelty === "oui" && !product.isNew) return false;
  if (filters.best === "oui" && !product.popular) return false;
  if (filters.price === "0-300" && product.price >= 300) return false;
  if (filters.price === "300-500" && (product.price < 300 || product.price >= 500)) return false;
  if (filters.price === "500-1000" && (product.price < 500 || product.price >= 1000)) return false;
  if (filters.price === "1000+" && product.price < 1000) return false;
  return true;
}
