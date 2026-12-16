"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo, ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store";
import { Button, Container, Eyebrow } from "@/components/ui";
import { categoriesInUse, categoryIntro, collectionOf, collections } from "@/lib/catalog";
import { categoryLabel } from "@/lib/format";
import { sceneImage, scenes } from "@/lib/world";
import type { Product } from "@/lib/types";

const FALLBACK_HERO = "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=2000&q=80";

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
  const { products, reviews } = useStore();
  const popular = products.filter((product) => product.popular);
  const rail = [...popular, ...products.filter((product) => !product.popular)].slice(0, 10);
  const departments = categoriesInUse(products);
  const heroImage = products.find((product) => product.id === "fauteuil-agneau")?.images[1] ?? FALLBACK_HERO;
  const proScene = scenes.find((scene) => scene.slug === "reception");
  const proImage = proScene ? sceneImage(proScene, products) : "";
  const published = reviews.filter((review) => review.status === "publie").slice(0, 3);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Photo src={heroImage} alt="Fauteuil LUMA bouclé dans un salon lumineux" priority className="absolute! inset-0 -z-10" sizes="100vw" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/75 via-ink/40 to-ink/5" />
        <Container className="flex min-h-[calc(100svh-7.25rem)] flex-col justify-end py-14 text-ivory md:py-20">
          <p className="rise text-[0.72rem] uppercase tracking-[0.32em] text-gold">Chaises · Fauteuils · Canapés · Tables · Lits</p>
          <h1 className="rise mt-5 max-w-3xl font-serif text-[3.4rem] leading-[0.92] [animation-delay:80ms] md:text-[5.5rem]">
            Le mobilier qui vous ressemble.
          </h1>
          <p className="rise mt-6 max-w-lg text-lg font-light leading-relaxed text-ivory/85 [animation-delay:160ms]">
            Des pièces en bois, en rotin et en tissus doux, choisies pour créer des intérieurs beaux, confortables et vivants.
          </p>
          <div className="rise mt-9 flex flex-wrap gap-3 [animation-delay:240ms]">
            <Button href="/catalogue" className="bg-ivory! px-8 text-ink! hover:bg-white!">Découvrir la boutique</Button>
            <Button href="/ambiances" variant="ghost" className="border-ivory/50! px-8 text-ivory! hover:bg-ivory/10!">Voir les ambiances</Button>
          </div>
          <div className="rise mt-12 flex flex-wrap gap-2 [animation-delay:320ms]">
            {departments.map((id) => (
              <Link
                key={id}
                href={`/catalogue?categorie=${id}`}
                className="rounded-full border border-ivory/30 bg-ivory/10 px-4 py-2 text-sm backdrop-blur-sm transition hover:bg-ivory hover:text-ink"
              >
                {categoryLabel[id]} <span className="opacity-60">{products.filter((product) => product.category === id).length}</span>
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
          <SectionHead eyebrow="La boutique" title="Trouvez votre pièce" href="/catalogue" link="Toute la boutique" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((id) => {
              const items = products.filter((product) => product.category === id);
              return (
                <Link key={id} href={`/catalogue?categorie=${id}`} className="group relative block overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-ink/[0.06]">
                  <Photo src={items[0].images[0]} alt={categoryLabel[id]} position={items[0].coverPosition} className="aspect-[4/5] bg-white!" sizes="(min-width: 1024px) 24vw, 50vw" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/25 to-transparent p-5 pt-16 text-ivory">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="font-serif text-3xl leading-none">{categoryLabel[id]}</p>
                        <p className="mt-2 text-xs font-light text-ivory/80">{categoryIntro[id]}</p>
                      </div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ivory text-ink transition duration-300 group-hover:translate-x-1">
                        <Arrow />
                      </span>
                    </div>
                    <p className="mt-3 text-[0.7rem] uppercase tracking-[0.2em] text-ivory/70">{items.length} pièce{items.length > 1 ? "s" : ""}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <Carousel title="Les pièces les plus aimées" eyebrow="Best-sellers" href="/catalogue?tri=meilleures-ventes" products={rail} />

      <section className="py-20 md:py-24">
        <Container>
          <SectionHead eyebrow="Collections" title="Trois styles, une même maison" href="/collections/bois-nature" link="Voir les collections" />
          <div className="mt-10 grid gap-4 md:grid-cols-2 md:grid-rows-2">
            {collections.map((item, index) => {
              const items = products.filter((product) => collectionOf(product) === item.id);
              const image = items.find((product) => product.images[1])?.images[1] ?? items[0]?.images[0];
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
            {scenes.slice(0, 3).map((scene) => {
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
