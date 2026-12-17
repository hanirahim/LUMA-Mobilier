"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { categoriesInUse, categoryOrder } from "@/lib/catalog";
import { categoryLabel, cx } from "@/lib/format";
import { Logo } from "./logo";
import { useStore } from "./store";
import { Container } from "./ui";

/** Shop departments that hold at least one piece, so an empty aisle never shows in the menu. */
function useDepartments() {
  const { products } = useStore();
  const ids = products.length ? categoriesInUse(products) : categoryOrder;
  return ids.map((id) => ({ href: `/catalogue?categorie=${id}`, label: categoryLabel[id] }));
}

function useLinks() {
  const departments = useDepartments();
  return [
    { href: "/catalogue", label: "Boutique" },
    ...departments,
    { href: "/collections/bois-nature", label: "Collections" },
    { href: "/ambiances", label: "Ambiances" },
    { href: "/pro", label: "LUMA PRO" },
  ];
}

const promises = [
  "Livraison offerte dès 800 € en France",
  "Retours sous 14 jours",
  "Paiement sécurisé",
  "Garantie 2 ans sur la structure",
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");
  const { notice } = useStore();

  return (
    <>
      {admin ? null : <Header />}
      <div className={admin ? "min-h-screen" : "flex flex-1 flex-col pt-[6.75rem] md:pt-[7.25rem]"}>{children}</div>
      {admin ? null : <Footer />}
      {admin ? null : (
        <Link
          href="/contact"
          className={`fixed bottom-5 right-5 z-40 items-center gap-2 rounded-full ${pathname.startsWith("/produit") ? "hidden lg:flex" : "flex"} bg-ink px-5 py-3 text-sm text-ivory shadow-[0_10px_30px_-10px_rgba(23,23,23,0.6)] transition hover:-translate-y-0.5`}
        >
          <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
          Une question ?
        </Link>
      )}
      {notice ? (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-ivory shadow-lg">
          {notice}
        </div>
      ) : null}
    </>
  );
}

function PromiseBar() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % promises.length), 4000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="bg-ink text-ivory">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-10 px-5 text-[0.72rem] tracking-[0.14em] md:justify-between md:px-8">
        <p className="md:hidden" aria-live="polite">{promises[index]}</p>
        {promises.map((item) => (
          <p key={item} className="hidden md:block">
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}

function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, favorites } = useStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [openedOn, setOpenedOn] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const links = useLinks();

  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
    setSearch(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open && !search) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setSearch(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, search]);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <PromiseBar />
      <div className={cx("border-b transition duration-300", scrolled ? "border-sand bg-ivory/95 shadow-[0_8px_30px_-20px_rgba(23,23,23,0.35)] backdrop-blur-md" : "border-transparent bg-ivory")}>
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 md:h-20 md:px-8">
          <Logo />
          <nav aria-label="Navigation principale" className="hidden items-center gap-4 whitespace-nowrap text-[0.88rem] lg:flex xl:gap-6 xl:text-[0.92rem]">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="group relative py-2 text-ink/75 transition hover:text-ink">
                {link.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-ink transition duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-0.5">
            <button type="button" aria-label="Rechercher" aria-expanded={search} onClick={() => setSearch((value) => !value)} className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-sand/60">
              <Loupe />
            </button>
            <IconLink href="/compte/favoris" label="Favoris" count={favorites.length}>
              <Heart />
            </IconLink>
            <IconLink href="/panier" label="Panier" count={count}>
              <Bag />
            </IconLink>
            <IconLink href="/compte" label="Compte" className="hidden sm:grid">
              <Person />
            </IconLink>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center lg:hidden"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="flex w-5 flex-col gap-1.5">
                <span className={cx("h-px bg-ink transition", open && "translate-y-[3.5px] rotate-45")} />
                <span className={cx("h-px bg-ink transition", open && "-translate-y-[3.5px] -rotate-45")} />
              </span>
            </button>
          </div>
        </div>
        {search ? (
          <form
            className="border-t border-sand bg-ivory"
            onSubmit={(event) => {
              event.preventDefault();
              router.push(query.trim() ? `/catalogue?q=${encodeURIComponent(query.trim())}` : "/catalogue");
            }}
          >
            <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
              <Loupe />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Canapé bouclé, lit en chêne, chaise en cuir…"
                className="h-12 flex-1 bg-transparent text-lg outline-none placeholder:text-ink/35"
                aria-label="Rechercher une pièce"
              />
              <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm text-ivory">Chercher</button>
            </div>
          </form>
        ) : null}
      </div>
      {open ? (
        <div className="h-[calc(100dvh-6.75rem)] overflow-y-auto border-t border-sand bg-ivory px-6 py-8 lg:hidden">
          <nav aria-label="Menu" className="flex flex-col">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="flex items-center justify-between border-b border-sand py-4 font-serif text-3xl">
                {link.label}
                <Arrow />
              </Link>
            ))}
          </nav>
          <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
            <Link href="/compte" className="rounded-2xl bg-sand/50 px-4 py-3">Mon compte</Link>
            <Link href="/contact" className="rounded-2xl bg-sand/50 px-4 py-3">Contact</Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function IconLink({ href, label, count = 0, className, children }: { href: string; label: string; count?: number; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={count ? `${label} (${count})` : label} className={cx("relative grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-sand/60", className)}>
      {children}
      {count > 0 ? (
        <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-medium text-ink">{count}</span>
      ) : null}
    </Link>
  );
}

function Footer() {
  const departments = useDepartments();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const columns = [
    ["Boutique", [["/catalogue", "Toute la boutique"], ...departments.map((item) => [item.href, item.label])]],
    ["La maison", [["/collections/bois-nature", "Collections"], ["/ambiances", "Ambiances"], ["/univers", "Inspiration"], ["/style", "Votre style"], ["/pro", "LUMA PRO"], ["/a-propos", "À propos"]]],
    ["Service", [["/contact", "Contact"], ["/faq", "FAQ"], ["/livraison", "Livraison"], ["/retours", "Retours"], ["/conditions", "Conditions générales"], ["/confidentialite", "Confidentialité"]]],
  ] as const;
  return (
    <footer className="mt-auto bg-ink text-ivory">
      <Container className="max-w-7xl py-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <p className="font-serif text-4xl leading-tight md:text-5xl">Votre intérieur mérite du beau.</p>
            <p className="mt-4 max-w-sm font-light text-ivory/65">Une nouvelle pièce, une ambiance, une offre. Une lettre de temps en temps, jamais plus.</p>
            {done ? (
              <p className="mt-6 text-sm text-gold">C’est noté. Bienvenue chez LUMA.</p>
            ) : (
              <form
                className="mt-6 flex max-w-md items-center gap-2 rounded-full bg-ivory/10 p-1.5 ring-1 ring-ivory/15 focus-within:ring-gold"
                onSubmit={async (event) => {
                  event.preventDefault();
                  await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
                  setDone(true);
                }}
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Votre e-mail"
                  aria-label="Votre e-mail"
                  className="h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-ivory outline-none placeholder:text-ivory/45"
                />
                <button type="submit" className="h-11 rounded-full bg-gold px-5 text-sm font-medium text-ink transition hover:bg-[#d4b57f]">S’inscrire</button>
              </form>
            )}
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map(([title, items]) => (
              <div key={title}>
                <p className="text-[0.7rem] uppercase tracking-[0.22em] text-gold">{title}</p>
                <ul className="mt-5 space-y-3 text-sm text-ivory/75">
                  {items.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className="transition hover:text-ivory">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>
      <div className="border-t border-ivory/10">
        <Container className="flex max-w-7xl flex-col gap-4 py-6 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <Logo compact className="text-ivory" />
          <p>© {new Date().getFullYear()} LUMA · Mobilier pour la maison et les lieux qui reçoivent</p>
          <p className="flex gap-2">
            {["Visa", "Mastercard", "Virement"].map((item) => (
              <span key={item} className="rounded border border-ivory/20 px-2 py-1 text-[0.65rem] tracking-wide text-ivory/70">{item}</span>
            ))}
          </p>
        </Container>
      </div>
    </footer>
  );
}

function Loupe() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Heart() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
    </svg>
  );
}

function Bag() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M6 8h12l-1 12H7L6 8z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

function Person() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19c1.5-3 3.8-4.5 7-4.5S17.5 16 19 19" />
    </svg>
  );
}
