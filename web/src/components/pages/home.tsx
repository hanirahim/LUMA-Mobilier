"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo, ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store";
import { Button, Container, Eyebrow } from "@/components/ui";
import { categoriesInUse, collectionOf, collections } from "@/lib/catalog";
import { categoryLabel, euro } from "@/lib/format";
import { categoryPicks, collectionPicks, heroPicks, lowestPrice, pickPhoto, pickPhotos, rooms } from "@/lib/showcase";
import { liveScenes, sceneImage } from "@/lib/world";
import type { Product } from "@/lib/types";

const services = [
  { icon: "truck", title: "Livraison en France", text: "Offerte dès 800 €, suivie jusqu’à chez vous." },
  { icon: "spark", title: "Fabriqué à la demande", text: "Chaque pièce est préparée pour vous." },
  { icon: "return", title: "14 jours pour changer d’avis", text: "L’enlèvement est organisé par nos soins." },
  { icon: "lock", title: "Paiement sécurisé", text: "Carte bancaire ou virement." },
] as const;

const reasons = [
  ["Des matières vraies", "Bois massif, rotin, bouclé, velours. Des pièces qui se patinent au lieu de s’user."],
  ["Le confort d’abord", "Des assises profondes, des dossiers qui soutiennent, des proportions justes."],
  ["Un prix juste", "Des modèles choisis directement auprès des fabricants, sans détour inutile."],
  ["Pour les pros aussi", "Restaurants, hôtels, mariages : les mêmes pièces, en grande quantité, sur devis."],
];

export function HomePage() {
  const { products: catalog, reviews, catalogReady } = useStore();
  // Wait for the live catalogue, so the built-in pieces never flash on the home page before being replaced.
  const products = catalogReady ? catalog : [];
  const popular = products.filter((product) => product.popular);
  const rail = [...popular, ...products.filter((product) => !product.popular)].slice(0, 10);
  const smallPrices = mixDepartments(products.filter((product) => product.price > 0 && product.price < 500)).slice(0, 10);
  const departments = categoriesInUse(products);
  const heroPhotos = pickPhotos(products, heroPicks).slice(0, 3);
  const hero = heroPhotos[0] ?? pickPhoto(products, [], products);
  const scenesShown = liveScenes(products);
  // The inspiration rooms start with the ones whose photo is not already at the top of the page.
  const heroIds = new Set(heroPhotos.map((photo) => photo.product.id));
  const inspiration = [...scenesShown.filter((scene) => !heroIds.has(scene.cover.id)), ...scenesShown.filter((scene) => heroIds.has(scene.cover.id))].slice(0, 3);
  const proScene = scenesShown.find((scene) => scene.slug === "reception");
  const proImage = proScene ? sceneImage(proScene, products) : "";
  const published = reviews.filter((review) => review.status === "publie").slice(0, 3);
  const roomsShown = rooms
    .map((room) => ({ ...room, items: products.filter((product) => room.categories.includes(product.category)) }))
    .filter((room) => room.items.length);

  return (
    <>
      <section className="relative overflow-hidden bg-ivory">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-sand/50 blur-3xl" />
        <Container className="relative grid gap-8 py-6 sm:gap-10 md:py-14 lg:min-h-[calc(100svh-7.25rem)] lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14">
          <div>
            <p className="rise hidden text-[0.72rem] uppercase tracking-[0.32em] text-wood sm:block">
              {departments.map((id) => categoryLabel[id]).join(" · ") || "Mobilier"}
            </p>
            <h1 className="rise font-serif text-[3.2rem] sm:mt-5 leading-[0.92] [animation-delay:80ms] md:text-[5rem] xl:text-[5.6rem]">
              Le mobilier qui vous <em className="text-wood">ressemble.</em>
            </h1>
            <p className="rise mt-6 max-w-lg text-lg font-light leading-relaxed text-ink/70 [animation-delay:160ms]">
              Canapés enveloppants, fauteuils de caractère, lits en bois massif. Des pièces choisies pour leur matière et leur confort, livrées chez vous partout en France.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3 [animation-delay:240ms]">
              <Button href="/catalogue" className="px-8">Découvrir la boutique</Button>
              <Button href="/ambiances" variant="ghost" className="px-8">Voir les ambiances</Button>
            </div>
            <dl className="rise mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-sand pt-6 [animation-delay:320ms]">
              <Stat value={`${products.length || "—"}`} label="pièces à choisir" />
              <Stat value={`${departments.length || "—"}`} label="rayons" />
              <Stat value="14 j" label="pour changer d’avis" />
            </dl>
          </div>

          <div className="rise relative order-first grid h-[22rem] grid-cols-[1.25fr_1fr] grid-rows-2 gap-2 [animation-delay:160ms] sm:h-[36rem] sm:gap-3 lg:order-none lg:h-[min(40rem,calc(100svh-11rem))]">
            {hero ? (
              <Link href={`/produit/${hero.product.slug}`} className="group relative row-span-2 overflow-hidden rounded-[1.75rem]">
                <Photo src={hero.src} alt={hero.product.name} priority className="h-full" sizes="(min-width: 1024px) 32vw, 60vw" />
                <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-ivory/90 px-4 py-3 text-sm shadow-lg backdrop-blur-md">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{hero.product.name}</span>
                    <span className="text-ink/60">{euro(hero.product.price)}</span>
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-ivory transition group-hover:translate-x-0.5">
                    <Arrow />
                  </span>
                </span>
              </Link>
            ) : (
              <div className="row-span-2 rounded-[1.75rem] bg-sand" />
            )}
            {heroPhotos.slice(1, 3).map((photo) => (
              <Link key={photo.product.id} href={`/produit/${photo.product.slug}`} className="group relative overflow-hidden rounded-[1.5rem]">
                <Photo src={photo.src} alt={photo.product.name} priority className="h-full" sizes="(min-width: 1024px) 24vw, 40vw" />
                <span className="absolute bottom-3 left-3 hidden rounded-full bg-ivory/90 px-3 py-1.5 text-xs backdrop-blur-md sm:block">
                  {categoryLabel[photo.product.category]} · {euro(photo.product.price)}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-sand bg-ivory">
        <Container className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 lg:grid-cols-4">
          {services.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand/60 text-wood">
                <Icon name={item.icon} />
              </span>
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="mt-0.5 text-xs font-light text-ink/60">{item.text}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      <section className="py-20 md:py-24">
        <Container>
          <SectionHead eyebrow="Pièce par pièce" title="Meubler chaque pièce de la maison" href="/catalogue" link="Toute la boutique" />
          <div className={`mt-10 grid gap-4 ${roomsShown.length >= 3 ? "lg:grid-cols-3" : roomsShown.length === 2 ? "md:grid-cols-2" : ""}`}>
            {roomsShown.map((room) => {
              const photo = pickPhoto(products, room.picks, room.items);
              const used = room.categories.filter((id) => room.items.some((product) => product.category === id));
              return (
                <article key={room.id} className="group relative overflow-hidden rounded-[1.5rem] bg-ink text-ivory">
                  {photo ? <Photo src={photo.src} alt={room.name} className="aspect-[4/5]" sizes="(min-width: 1024px) 33vw, 100vw" /> : <div className="aspect-[4/5] bg-sand" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                    <p className="text-[0.7rem] uppercase tracking-[0.22em] text-gold">
                      {room.items.length} pièces · dès {euro(lowestPrice(room.items))}
                    </p>
                    <h3 className="mt-2 font-serif text-4xl leading-none md:text-[2.6rem]">
                      <Link href={`/catalogue?categorie=${used[0]}`} className="after:absolute after:inset-0">{room.name}</Link>
                    </h3>
                    <p className="mt-2 max-w-xs text-sm font-light text-ivory/80">{room.line}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {used.map((id) => (
                        <Link
                          key={id}
                          href={`/catalogue?categorie=${id}`}
                          className="relative z-10 rounded-full border border-ivory/40 bg-ivory/10 px-4 py-2 text-sm backdrop-blur-sm transition hover:bg-ivory hover:text-ink"
                        >
                          {categoryLabel[id]}
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {rail.length ? <Carousel title="Les pièces les plus aimées" eyebrow="Best-sellers" href="/catalogue?tri=meilleures-ventes" products={rail} /> : null}

      <section className="py-20 md:py-24">
        <Container>
          <SectionHead eyebrow="La boutique" title="Trouvez votre pièce" href="/catalogue" link="Tout voir" />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {departments.map((id) => {
              const items = products.filter((product) => product.category === id);
              const photo = pickPhoto(products, categoryPicks[id] ?? [], items);
              return (
                <Link key={id} href={`/catalogue?categorie=${id}`} className="group block">
                  <div className="overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-ink/[0.06]">
                    {photo ? (
                      <Photo src={photo.src} alt={categoryLabel[id]} position={photo.product.coverPosition} className="aspect-square" sizes="(min-width: 1024px) 20vw, 50vw" />
                    ) : (
                      <div className="aspect-square bg-sand" />
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <p className="font-serif text-2xl leading-none transition group-hover:text-wood md:text-3xl">{categoryLabel[id]}</p>
                    <p className="text-xs text-ink/55">{items.length}</p>
                  </div>
                  <p className="mt-1 text-sm font-light text-ink/60">dès {euro(lowestPrice(items))}</p>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {smallPrices.length >= 4 ? (
        <section className="bg-sand/35 py-16 md:py-20">
          <Carousel title="Petits prix, grand effet" eyebrow="Moins de 500 €" href="/catalogue?tri=prix-asc" products={smallPrices} />
        </section>
      ) : null}

      <section className="py-20 md:py-24">
        <Container>
          <SectionHead eyebrow="Collections" title="Trois styles, une même maison" href="/collections/bois-nature" link="Voir les collections" />
          <div className="mt-10 grid gap-4 md:grid-cols-2 md:grid-rows-2">
            {collections.map((item, index) => {
              const items = products.filter((product) => collectionOf(product) === item.id);
              const picked = pickPhotos(items, collectionPicks[item.id] ?? [])[0];
              const image = picked?.src ?? items.find((product) => product.images[1])?.images[1] ?? items[0]?.images[0];
              return (
                <Link
                  key={item.id}
                  href={`/collections/${item.id}`}
                  className={`group relative block overflow-hidden rounded-[1.5rem] ${index === 0 ? "md:row-span-2" : ""}`}
                >
                  {image ? (
                    <Photo src={image} alt={item.name} className={index === 0 ? "aspect-[4/5] h-full md:aspect-auto" : "aspect-[16/10]"} sizes="(min-width: 768px) 50vw, 100vw" />
                  ) : (
                    <div className="aspect-[16/10] bg-sand" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-ivory md:p-8">
                    <div>
                      <p className="text-[0.7rem] uppercase tracking-[0.22em] text-gold">{items.length} pièces</p>
                      <p className="mt-2 font-serif text-4xl md:text-5xl">{item.name}</p>
                      <p className="mt-2 max-w-sm text-sm font-light text-ivory/85">{item.line}</p>
                    </div>
                    <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-ivory/50 transition duration-300 group-hover:bg-ivory group-hover:text-ink sm:grid">
                      <Arrow />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-sand/35 py-20 md:py-24">
        <Container>
          <SectionHead eyebrow="Inspiration" title="Des pièces déjà composées" href="/ambiances" link="Toutes les ambiances" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {inspiration.map((scene) => {
              const lines = scene.items.map((item) => products.find((product) => product.id === item.id)).filter(Boolean) as Product[];
              return (
                <Link key={scene.slug} href={`/ambiance/${scene.slug}`} className="group block">
                  <div className="overflow-hidden rounded-[1.25rem]">
                    <Photo src={sceneImage(scene, products)} alt={scene.title} className="aspect-[4/5]" sizes="(min-width: 768px) 30vw, 100vw" />
                  </div>
                  <p className="mt-4 text-[0.7rem] uppercase tracking-[0.2em] text-wood">{scene.room} · {lines.length} pièce{lines.length > 1 ? "s" : ""}</p>
                  <p className="mt-1 font-serif text-3xl transition group-hover:text-wood">{scene.title}</p>
                  <p className="mt-1 text-sm font-light text-ink/65">{scene.line}</p>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="py-20 md:py-24">
        <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <Eyebrow>Pourquoi LUMA</Eyebrow>
            <h2 className="mt-3 font-serif text-5xl leading-[0.95] md:text-6xl">Moins de pièces, mieux choisies.</h2>
            <p className="mt-5 max-w-md font-light leading-relaxed text-ink/70">
              Nous sélectionnons chaque modèle pour sa matière, son confort et sa tenue dans le temps. Puis nous vous l’apportons, simplement.
            </p>
            <Button href="/a-propos" variant="ghost" className="mt-8">Notre histoire</Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map(([title, text], index) => (
              <article key={title} className="rounded-[1.25rem] border border-sand bg-white/60 p-6">
                <p className="font-serif text-2xl text-wood">0{index + 1}</p>
                <h3 className="mt-3 text-lg font-medium">{title}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-ink/65">{text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {published.length ? (
        <section className="pb-20">
          <Container>
            <SectionHead eyebrow="Ils vivent avec LUMA" title="Avis clients" />
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {published.map((review) => (
                <li key={review.id} className="rounded-[1.25rem] bg-white p-7 ring-1 ring-ink/[0.06]">
                  <p className="tracking-[0.2em] text-gold" aria-label={`${review.rating} sur 5`}>{"★".repeat(review.rating)}</p>
                  <p className="mt-3 font-serif text-2xl leading-snug">« {review.text} »</p>
                  <p className="mt-4 text-sm text-ink/60">{review.author}{review.city ? ` · ${review.city}` : ""}{review.verified ? " · Avis vérifié" : ""}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <section className="pb-24">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-ink text-ivory">
            {proImage ? <Photo src={proImage} alt="Chaises LUMA pour une réception" className="absolute! inset-0 -z-10 opacity-45" sizes="100vw" /> : null}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/20" />
            <div className="max-w-xl px-8 py-16 md:px-14 md:py-20">
              <p className="text-[0.72rem] uppercase tracking-[0.28em] text-gold">LUMA PRO</p>
              <h2 className="mt-4 font-serif text-5xl leading-[0.95] md:text-6xl">Restaurants, hôtels, mariages.</h2>
              <p className="mt-5 font-light leading-relaxed text-ivory/80">
                Les mêmes pièces, en grande quantité. Dites-nous votre projet, nous revenons vers vous avec une proposition claire.
              </p>
              <Button href="/pro" className="mt-8 bg-gold! px-8 text-ink! hover:bg-[#d4b57f]!">Demander un devis</Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

/** Cheapest pieces first, taking one department after another so a single aisle does not fill the rail. */
function mixDepartments(list: Product[]) {
  const groups = new Map<string, Product[]>();
  for (const product of [...list].sort((a, b) => a.price - b.price)) groups.set(product.category, [...(groups.get(product.category) ?? []), product]);
  const queues = [...groups.values()];
  const mixed: Product[] = [];
  while (queues.some((queue) => queue.length)) for (const queue of queues) if (queue.length) mixed.push(queue.shift()!);
  return mixed;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="font-serif text-4xl leading-none">{value}</dd>
      <dd className="mt-1 text-xs font-light text-ink/60">{label}</dd>
    </div>
  );
}

function SectionHead({ eyebrow, title, href, link }: { eyebrow: string; title: string; href?: string; link?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">{title}</h2>
      </div>
      {href && link ? (
        <Link href={href} className="group flex items-center gap-2 text-sm">
          <span className="underline-offset-4 group-hover:underline">{link}</span>
          <Arrow />
        </Link>
      ) : null}
    </div>
  );
}

function Carousel({ eyebrow, title, href, products }: { eyebrow: string; title: string; href: string; products: Product[] }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="py-4">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-3 font-serif text-4xl leading-none md:text-5xl">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Link href={href} className="mr-3 text-sm underline-offset-4 hover:underline">Tout voir</Link>
            <button type="button" onClick={() => move(-1)} aria-label="Pièces précédentes" className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-ivory">
              <Arrow left />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Pièces suivantes" className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-ivory">
              <Arrow />
            </button>
          </div>
        </div>
        <div ref={track} className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto scroll-smooth px-5 pb-6 md:scroll-px-8 [scrollbar-width:none] md:-mx-8 md:px-8 [&::-webkit-scrollbar]:hidden">
          {products.map((product) => (
            <div key={product.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[calc(25%-0.95rem)]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Arrow({ left = false }: { left?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={left ? "rotate-180" : ""}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Icon({ name }: { name: (typeof services)[number]["icon"] }) {
  const paths: Record<typeof name, React.ReactNode> = {
    truck: (
      <>
        <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
        <circle cx="7" cy="17.5" r="1.6" />
        <circle cx="17" cy="17.5" r="1.6" />
      </>
    ),
    spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
    return: (
      <>
        <path d="M4 9h11a5 5 0 0 1 0 10H8" />
        <path d="M8 5 4 9l4 4" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  };
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
