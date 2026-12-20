"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Photo, ProductCard } from "@/components/product-card";
import { Model360 } from "@/components/model-360";
import { ReviewPhotos } from "@/components/review-photos";
import { useStore } from "@/components/store";
import { Button, Container, Eyebrow, Field, Stepper, TextArea } from "@/components/ui";
import { isUsefulSpec, productDimensions, publicDetails } from "@/lib/dimensions";
import { availabilityLabel, categoryLabel, dimensionsLabel, euro } from "@/lib/format";
import { configuredPrice } from "@/lib/pricing";
import { ratingOf, serviceFaq } from "@/lib/world";

export function ProductView({ slug }: { slug: string }) {
  const { products, reviews, catalogReady, addToCart, favorites, toggleFavorite, profile, toast } = useStore();
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    if (!catalogReady) return <div className="grid min-h-[50vh] place-items-center font-serif text-2xl tracking-[0.2em]">LUMA</div>;
    return (
      <Container className="py-28 text-center">
        <h1 className="font-serif text-5xl">Cette pièce n’est plus au catalogue.</h1>
        <Button href="/catalogue" className="mt-8">Retour au catalogue</Button>
      </Container>
    );
  }

  return (
    <ProductBody
      key={product.id}
      productId={product.id}
      loved={favorites.includes(product.id)}
      onLove={() => toggleFavorite(product.id)}
      onAdd={addToCart}
      profileEmail={profile.email}
      related={products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4)}
      complements={products.filter((item) => item.category !== product.category && item.collection === product.collection).slice(0, 4)}
      reviews={reviews.filter((review) => review.productId === product.id)}
      toast={toast}
    />
  );
}

function ProductBody({
  productId,
  loved,
  onLove,
  onAdd,
  related,
  complements,
  reviews,
  toast,
}: {
  productId: string;
  loved: boolean;
  onLove: () => void;
  onAdd: (item: { productId: string; mode: "achat"; quantity: number; color: string; material?: string; finish?: string }, name: string) => void;
  profileEmail: string;
  related: { id: string }[];
  complements: { id: string }[];
  reviews: { id: string; author: string; city: string; rating: number; text: string; verified?: boolean; photos?: string[] }[];
  toast: (message: string) => void;
}) {
  const { products } = useStore();
  const router = useRouter();
  const product = products.find((item) => item.id === productId)!;
  const [image, setImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const model = product.model3d?.glb ? product.model3d : undefined;
  // The 3D view opens first when the piece has one (the model can arrive after the first render).
  const [chose360, setView360] = useState<boolean | null>(null);
  const view360 = Boolean(model) && (chose360 ?? true);
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [showColor, setShowColor] = useState(false);
  const colorImage = product.colors.find((item) => item.name === color)?.image;
  const material = product.materials[0] ?? "";
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const dimensions = productDimensions(product);
  const details = publicDetails(product.details);
  const specs = (product.specs ?? []).filter(isUsefulSpec);
  const price = configuredPrice(product.price);
  const rating = ratingOf(reviews);
  const viewingColor = showColor && Boolean(colorImage);
  const active = viewingColor && colorImage ? colorImage : (product.images[image] ?? product.images[0]);
  const disabled = product.availability === "indisponible";

  function line() {
    return { productId: product.id, mode: "achat" as const, quantity, color, material };
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: product.name, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    toast("Le lien est copié.");
  }

  return (
    <Container className="py-8 pb-28 md:py-12 lg:pb-12">
      <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-sm text-ink/50">
        <Link href="/" className="hover:text-ink">Accueil</Link>
        <span>/</span>
        <Link href={`/catalogue?categorie=${product.category}`} className="hover:text-ink">{categoryLabel[product.category]}</Link>
        <span>/</span>
        <span className="text-ink/80">{product.name}</span>
      </nav>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div className="min-w-0 lg:sticky lg:top-32">
          <div className="flex flex-col-reverse gap-3 md:flex-row">
            {product.images.length > 1 || model ? (
              <div className="flex gap-2 overflow-x-auto md:w-20 md:flex-col md:overflow-visible">
                {model ? (
                  <button
                    type="button"
                    onClick={() => setView360(true)}
                    className={`relative w-16 shrink-0 overflow-hidden rounded-xl bg-white ring-2 transition md:w-full ${view360 ? "ring-ink" : "ring-transparent opacity-80 hover:opacity-100"}`}
                    aria-label="Vue 360°"
                    aria-current={view360}
                  >
                    {product.video360 ? (
                      <video src={product.video360.url} autoPlay muted loop playsInline preload="metadata" className="aspect-square w-full object-cover" aria-hidden="true" />
                    ) : (
                      <span className="grid aspect-square place-items-center text-ink/70" aria-hidden="true">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><ellipse cx="12" cy="12" rx="9" ry="3.5" /><path d="M12 3.5v13" /><path d="M17 16.8l2.2-1.3-1-2.3" /></svg>
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-ivory/90 py-0.5 text-center text-[0.65rem] font-medium">360°</span>
                  </button>
                ) : null}
                {product.images.map((src, index) => (
                  <button
                    key={`${index}-${src}`}
                    type="button"
                    onClick={() => {
                      setImage(index);
                      setShowColor(false);
                      setView360(false);
                    }}
                    className={`w-16 shrink-0 overflow-hidden rounded-xl bg-white ring-2 transition md:w-full ${index === image && !viewingColor && !view360 ? "ring-ink" : "ring-transparent opacity-70 hover:opacity-100"}`}
                    aria-label={`Photo ${index + 1}`}
                    aria-current={index === image && !viewingColor && !view360}
                  >
                    <Photo src={src} alt="" className="aspect-square bg-white!" sizes="80px" />
                  </button>
                ))}
              </div>
            ) : null}
            {model && view360 ? (
              <div className="relative flex-1">
                <Model360 glb={model.glb!} usdz={model.usdz} alt={`${product.name}, vue 360°`} poster={product.images[0]} heightCm={product.dimensions.hauteur || undefined} className="aspect-[4/5] rounded-[1.5rem] ring-1 ring-ink/[0.06]" />
                <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-ivory/95 px-3 py-1.5 text-xs">Vue 360° · tournez avec le doigt</span>
              </div>
            ) : (
            <button type="button" className="relative block flex-1 overflow-hidden rounded-[1.5rem] bg-white text-left ring-1 ring-ink/[0.06]" onClick={() => setZoom(true)} aria-label="Agrandir la photo">
              <Photo src={active} alt={product.name} priority position={image === 0 && !viewingColor ? product.coverPosition : undefined} className="aspect-[4/5] bg-white!" sizes="(min-width: 1024px) 55vw, 100vw" />
              {product.popular ? <span className="absolute left-4 top-4 rounded-full bg-ivory/95 px-3 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em]">Best-seller</span> : null}
              <span className="absolute bottom-4 right-4 rounded-full bg-ivory/95 px-3 py-1.5 text-xs">{viewingColor ? color : `${image + 1} / ${product.images.length}`}</span>
            </button>
            )}
          </div>
        </div>
        <div className="lg:pt-4">
          <div className="flex items-start justify-between gap-4">
            <Eyebrow>{categoryLabel[product.category]}</Eyebrow>
            <button type="button" onClick={onLove} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${loved ? "border-[#b5483a] text-[#b5483a]" : "border-sand hover:border-ink"}`} aria-pressed={loved}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill={loved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" /></svg>
              {loved ? "Dans vos favoris" : "Favori"}
            </button>
          </div>
          <h1 className="mt-3 font-serif text-5xl leading-none md:text-6xl">{product.name}</h1>
          <p className="mt-5 max-w-md text-lg font-light leading-relaxed text-ink/75">{product.description}</p>
          {rating > 0 ? <p className="mt-4 text-sm">{rating.toLocaleString("fr-FR")} / 5 · {reviews.length} avis</p> : null}
          <p className="mt-6 font-serif text-4xl">{euro(price)}</p>
          <p className="mt-2 text-sm text-ink/60">
            {availabilityLabel[product.availability]}
            {product.availability === "en_stock" ? ` · ${product.stock} disponible${product.stock > 1 ? "s" : ""}` : ""}
            {product.availability === "sur_commande" ? " · Fabriquée à la demande, le délai est indiqué au devis." : ""}
          </p>

          <div className="mt-7">
            <p className="text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">
              Couleur <span className="ml-2 normal-case tracking-normal text-ink">{color}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.colors.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  title={item.name}
                  aria-label={item.name}
                  aria-pressed={color === item.name}
                  onClick={() => {
                    setColor(item.name);
                    setShowColor(Boolean(item.image));
                    if (item.image) setView360(false);
                  }}
                  className={
                    item.image
                      ? `h-16 w-16 overflow-hidden rounded-xl bg-white ring-1 transition ${color === item.name ? "ring-2 ring-ink ring-offset-2 ring-offset-ivory" : "ring-ink/15 hover:ring-ink/40"}`
                      : `grid h-10 w-10 place-items-center rounded-full ring-1 transition ${color === item.name ? "ring-2 ring-ink ring-offset-2 ring-offset-ivory" : "ring-ink/15 hover:ring-ink/40"}`
                  }
                >
                  {item.image ? (
                    <Photo src={item.image} alt="" className="aspect-square bg-white!" sizes="64px" />
                  ) : (
                    <span className="h-8 w-8 rounded-full" style={{ backgroundColor: item.hex }} />
                  )}
                </button>
              ))}
            </div>
          </div>
          {product.materials.length ? (
            <p className="mt-5 text-sm text-ink/65">
              <span className="text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Matières</span>
              <span className="ml-3">{product.materials.join(" · ")}</span>
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Stepper value={quantity} max={product.availability === "en_stock" ? Math.max(1, product.stock) : 12} onChange={setQuantity} />
            <p className="text-sm text-ink/50">Quantité</p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Button disabled={disabled} className="h-14 text-[0.95rem]" onClick={() => onAdd(line(), product.name)}>Ajouter au panier · {euro(price * quantity)}</Button>
            <Button
              variant="ghost"
              disabled={disabled}
              onClick={() => {
                onAdd(line(), product.name);
                router.push("/commander");
              }}
            >
              Acheter maintenant
            </Button>
            <div className="flex flex-wrap gap-4 text-sm">
              <button type="button" className="underline-offset-4 hover:underline" onClick={() => void share()}>Partager</button>
              <Link href="/pro" className="underline-offset-4 hover:underline">Demander un devis professionnel</Link>
            </div>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-3 text-xs">
            {["Livraison offerte dès 800 €", "Retours sous 14 jours", "Garantie 2 ans", "Paiement sécurisé"].map((item) => (
              <li key={item} className="flex items-center gap-2 rounded-2xl bg-sand/40 px-3 py-3">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-wood" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                {item}
              </li>
            ))}
          </ul>

          <dl className="mt-10 space-y-4 border-t border-sand pt-6 text-sm">
            {dimensions ? (
              <div>
                <dt className="text-ink/50">Dimensions</dt>
                <dd className="mt-1">{dimensionsLabel(dimensions)}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-ink/50">Livraison</dt>
              <dd className="mt-1">France métropolitaine. Atelier en 5 à 10 jours, offerte dès 800 €. Express en 2 à 4 jours.</dd>
            </div>
            <div>
              <dt className="text-ink/50">Garantie</dt>
              <dd className="mt-1">Deux ans sur la structure.</dd>
            </div>
            <div>
              <dt className="text-ink/50">Entretien</dt>
              <dd className="mt-1">Chiffon doux, eau claire. Le bois aime une huile, de temps en temps.</dd>
            </div>
          </dl>
          {details ? <p className="mt-6 font-light leading-relaxed text-ink/75">{details}</p> : null}
          {specs.length ? (
            <section className="mt-10 border-t border-sand pt-6">
              <h2 className="text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Caractéristiques</h2>
              <dl className="mt-4 divide-y divide-sand text-sm">
                {specs.map((spec, index) => (
                  <div key={`${spec.name}-${index}`} className="grid grid-cols-[minmax(8rem,40%)_1fr] gap-4 py-2.5">
                    <dt className="text-ink/50">{spec.name}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
      </div>

      <section className="mt-16 border-t border-sand pt-10">
        <h2 className="font-serif text-4xl">Questions fréquentes</h2>
        <ul className="mt-6 divide-y divide-sand">
          {serviceFaq.map((item) => (
            <li key={item.q}>
              <button type="button" className="flex w-full items-center justify-between py-4 text-left" onClick={() => setOpenFaq(openFaq === item.q ? null : item.q)}>
                <span>{item.q}</span>
                <span className="text-wood">{openFaq === item.q ? "–" : "+"}</span>
              </button>
              {openFaq === item.q ? <p className="pb-4 font-light text-ink/70">{item.a}</p> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-4xl">Avis</h2>
          <button type="button" className="text-sm underline-offset-4 hover:underline" onClick={() => setReviewOpen((value) => !value)}>Laisser un avis</button>
        </div>
        {rating > 0 ? <p className="mt-3 text-sm text-ink/60">Note {rating.toLocaleString("fr-FR")} / 5 · {reviews.length} avis</p> : null}
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.length === 0 ? <li className="font-light text-ink/60">Les premiers mots sur cette pièce seront les vôtres.</li> : null}
          {reviews.map((review) => (
            <li key={review.id} className="rounded-[1.3rem] border border-sand p-5">
              <p className="text-sm text-wood">{"●".repeat(review.rating)}</p>
              <p className="mt-3 font-light leading-relaxed">« {review.text} »</p>
              <ReviewPhotos photos={review.photos} />
              <p className="mt-3 text-sm">{review.author}{review.city ? ` · ${review.city}` : ""}{review.verified ? " · Avis vérifié" : ""}</p>
            </li>
          ))}
        </ul>
        {reviewOpen ? <ReviewForm productId={product.id} onDone={() => setReviewOpen(false)} /> : null}
      </section>

      <section className="mt-16">
        <h2 className="font-serif text-4xl">Vous pourriez aussi aimer</h2>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => {
            const found = products.find((entry) => entry.id === item.id);
            return found ? <ProductCard key={found.id} product={found} /> : null;
          })}
        </div>
      </section>
      {complements.length ? <section className="mt-16">
        <h2 className="font-serif text-4xl">Dans la même collection</h2>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {complements.map((item) => {
            const found = products.find((entry) => entry.id === item.id);
            return found ? <ProductCard key={found.id} product={found} /> : null;
          })}
        </div>
      </section> : null}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand bg-ivory/95 px-5 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-xl leading-tight">{product.name}</p>
            <p className="text-sm">{euro(price)}</p>
          </div>
          <Button disabled={disabled} className="h-11 px-5" onClick={() => onAdd(line(), product.name)}>Ajouter</Button>
        </div>
      </div>

      {zoom ? (
        <button type="button" className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-6" onClick={() => setZoom(false)} aria-label="Fermer">
          <img src={active} alt={product.name} className="max-h-[90vh] max-w-5xl rounded-[1.4rem] object-contain" />
        </button>
      ) : null}
    </Container>
  );
}

function ReviewForm({ productId, onDone }: { productId: string; onDone: () => void }) {
  const { profile, toast, refreshCatalog } = useStore();
  const [form, setForm] = useState({ author: profile.firstName, city: "", rating: 5, text: "" });
  return (
    <form
      className="mt-6 grid max-w-xl gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, productId, email: profile.email }),
        });
        const data = await response.json();
        if (!response.ok) {
          toast(data.error || "L'avis n'a pas pu être envoyé.");
          return;
        }
        toast("Merci. Votre avis sera lu par l'atelier.");
        await refreshCatalog();
        onDone();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Prénom" value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} required />
        <Field label="Ville" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
      </div>
      <Field label="Note (1 à 5)" type="number" min={1} max={5} value={form.rating} onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })} />
      <TextArea label="Votre mot" value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} required />
      <Button type="submit" className="w-fit">Envoyer</Button>
    </form>
  );
}
