"use client";

import Image from "next/image";
import Link from "next/link";
import { availabilityLabel, categoryLabel, euro } from "@/lib/format";
import { ratingOf } from "@/lib/world";
import type { Product } from "@/lib/types";
import { useStore } from "./store";

export function Photo({
  src,
  alt,
  className,
  priority = false,
  sizes = "100vw",
  position,
}: {
  position?: string;
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className ?? ""}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        style={position ? { objectPosition: position } : undefined}
        className="object-cover transition duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
  );
}

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const { addToCart, favorites, toggleFavorite, reviews } = useStore();
  const loved = favorites.includes(product.id);
  const disabled = product.availability === "indisponible";
  const notes = reviews.filter((review) => review.productId === product.id);
  const rating = ratingOf(notes);
  const sizes = "(min-width: 1280px) 25vw, (min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw";

  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-ink/[0.06] transition duration-500 group-hover:shadow-[0_24px_50px_-28px_rgba(23,23,23,0.45)]">
        <Link href={`/produit/${product.slug}`} className="relative block" aria-label={product.name}>
          <Photo src={product.images[0]} alt={product.name} className="aspect-[4/5] bg-white!" position={product.coverPosition} priority={eager} sizes={sizes} />
          {product.images[1] ? (
            <Photo
              src={product.images[1]}
              alt=""
              className="absolute! inset-0 bg-white! opacity-0 transition duration-700 group-hover:opacity-100 motion-reduce:transition-none"
              sizes={sizes}
            />
          ) : null}
        </Link>
        {product.popular ? (
          <span className="absolute left-3 top-3 rounded-full bg-ivory/95 px-3 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-ink shadow-sm">Best-seller</span>
        ) : null}
        <button
          type="button"
          aria-label={loved ? "Retirer des favoris" : "Ajouter aux favoris"}
          aria-pressed={loved}
          onClick={() => toggleFavorite(product.id)}
          className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-ivory/95 shadow-sm transition hover:scale-105 ${loved ? "text-[#b5483a]" : "text-ink"}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={loved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
          </svg>
        </button>
        <div className="absolute inset-x-3 bottom-3 translate-y-0 transition duration-300 sm:translate-y-[calc(100%+1rem)] sm:group-focus-within:translate-y-0 sm:group-hover:translate-y-0">
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              addToCart(
                {
                  productId: product.id,
                  mode: "achat",
                  quantity: 1,
                  color: product.colors[0]?.name ?? "",
                  material: product.materials[0] ?? "",
                  finish: "Naturelle",
                },
                product.name,
              )
            }
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink/95 text-[0.82rem] text-ivory backdrop-blur transition hover:bg-ink disabled:opacity-40"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M6 8h12l-1 12H7L6 8z" />
              <path d="M9 8V7a3 3 0 0 1 6 0v1" />
            </svg>
            Ajouter au panier
          </button>
        </div>
      </div>
      <Link href={`/produit/${product.slug}`} className="mt-4 block">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[0.68rem] uppercase tracking-[0.2em] text-wood">{categoryLabel[product.category]}</p>
          <div className="flex items-center gap-1" aria-label={`Couleurs : ${product.colors.map((item) => item.name).join(", ")}`}>
            {product.colors.slice(0, 4).map((item) => (
              <span key={item.name} title={item.name} className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: item.hex }} />
            ))}
            {product.colors.length > 4 ? <span className="text-[0.7rem] text-ink/50">+{product.colors.length - 4}</span> : null}
          </div>
        </div>
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <h3 className="font-serif text-[1.55rem] leading-tight transition group-hover:text-wood">{product.name}</h3>
          <p className="pt-1.5 text-[0.95rem] font-medium">{euro(product.price)}</p>
        </div>
        <p className="mt-1 flex items-center gap-2 text-xs text-ink/55">
          <span className={`h-1.5 w-1.5 rounded-full ${disabled ? "bg-ink/30" : "bg-[#5f8a5a]"}`} />
          {availabilityLabel[product.availability]}
          {rating > 0 ? <span>· ★ {rating.toLocaleString("fr-FR")} ({notes.length})</span> : null}
        </p>
      </Link>
    </article>
  );
}
