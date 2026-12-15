import { createSeed } from "@/lib/seed";
import type { CartItem, Order, Product, Profile, Rental, Reservation, Quote, Address } from "@/lib/types";
import { discountAmount, purchaseShipping } from "@/lib/pricing";
import { uid } from "@/lib/format";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "luma-mobile-v1";
const CATALOG_KEY = "luma-catalog-v1";
const seed = createSeed();

/** The site's address: the app reads the same catalogue (Firebase) as the site through its API. */
export const API_URL = (process.env.EXPO_PUBLIC_LUMA_API_URL ?? "https://web-hani-f526.vercel.app").replace(/\/$/, "");

type Catalog = { products: Product[]; categories: typeof seed.categories; reviews: typeof seed.reviews };

const builtIn: Catalog = {
  products: seed.products,
  categories: seed.categories,
  reviews: seed.reviews.filter((review) => review.status === "publie"),
};

/** Accepts the site's /api/catalog answer only if it has the expected shape. */
function readCatalog(data: unknown): Catalog | null {
  const value = data as Partial<Catalog> | null;
  if (!value || !Array.isArray(value.products) || !Array.isArray(value.categories)) return null;
  const products = value.products.filter(
    (product) => product && typeof product.id === "string" && typeof product.slug === "string" && Array.isArray(product.images),
  );
  return {
    products: products.map((product) => ({ ...product, colors: product.colors ?? [], materials: product.materials ?? [] })),
    categories: value.categories,
    reviews: Array.isArray(value.reviews) ? value.reviews : [],
  };
}

const emptyProfile: Profile = { firstName: "", lastName: "", email: "", phone: "", company: "" };

type Local = {
  cart: CartItem[];
  favorites: string[];
  profile: Profile;
  addresses: Address[];
  orders: Order[];
  rentals: Rental[];
  reservations: Reservation[];
  quotes: Quote[];
};

const emptyLocal: Local = {
  cart: [],
  favorites: [],
  profile: emptyProfile,
  addresses: [],
  orders: [],
  rentals: [],
  reservations: [],
  quotes: [],
};

type Store = {
  ready: boolean;
  products: Product[];
  categories: typeof seed.categories;
  reviews: typeof seed.reviews;
  cart: CartItem[];
  favorites: string[];
  profile: Profile;
  addresses: Address[];
  orders: Order[];
  rentals: Rental[];
  reservations: Reservation[];
  quotes: Quote[];
  notice: string | null;
  toast: (message: string) => void;
  addToCart: (item: Omit<CartItem, "lineId">, name: string) => void;
  updateCart: (lineId: string, quantity: number) => void;
  removeFromCart: (lineId: string) => void;
  clearCart: (lineIds?: string[]) => void;
  toggleFavorite: (id: string) => void;
  saveProfile: (profile: Profile) => void;
  saveAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
  confirmPurchase: (input: {
    customer: Profile;
    delivery: Address;
    note: string;
    promoCode: string;
    items: CartItem[];
  }) => Order;
  confirmRental: (input: {
    customer: Profile;
    delivery: Address;
    pickup: Address;
    note: string;
    items: CartItem[];
  }) => Rental;
  confirmReservation: (input: Omit<Reservation, "id" | "createdAt" | "status" | "productName"> & { productName: string }) => void;
  confirmQuote: (input: Omit<Quote, "id" | "createdAt" | "status">) => Quote;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [local, setLocal] = useState<Local>(emptyLocal);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<Catalog>(builtIn);

  // Last catalogue seen first (works offline), then the live one from the site.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(CATALOG_KEY)
      .then((raw) => {
        const cached = raw ? readCatalog(JSON.parse(raw)) : null;
        if (cached && !cancelled) setCatalog(cached);
      })
      .catch(() => undefined)
      .finally(() => {
        fetch(`${API_URL}/api/catalog`, { headers: { Accept: "application/json" } })
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => {
            const live = readCatalog(data);
            if (!live || cancelled) return;
            setCatalog(live);
            void AsyncStorage.setItem(CATALOG_KEY, JSON.stringify(live));
          })
          .catch(() => undefined);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setLocal({ ...emptyLocal, ...JSON.parse(raw) });
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(KEY, JSON.stringify(local));
  }, [local, ready]);

  const toast = useCallback((message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 2600);
  }, []);

  const value = useMemo<Store>(() => {
    const find = (id: string) => catalog.products.find((product) => product.id === id);

    return {
      ready,
      products: catalog.products,
      categories: catalog.categories,
      reviews: catalog.reviews,
      ...local,
      cart: local.cart.filter((line) => line.mode !== "location"),
      notice,
      toast,
      addToCart: (item, name) => {
        setLocal((prev) => {
          const existing = prev.cart.find(
            (line) =>
              line.productId === item.productId &&
              line.mode === "achat" &&
              line.color === item.color,
          );
          if (existing) {
            return {
              ...prev,
              cart: prev.cart.map((line) =>
                line.lineId === existing.lineId ? { ...line, quantity: line.quantity + item.quantity } : line,
              ),
            };
          }
          return { ...prev, cart: [...prev.cart.filter((line) => line.mode !== "location"), { ...item, mode: "achat", lineId: uid("lig") }] };
        });
        toast(`${name} a rejoint votre panier.`);
      },
      updateCart: (lineId, quantity) => {
        setLocal((prev) => ({
          ...prev,
          cart: prev.cart.map((line) => (line.lineId === lineId ? { ...line, quantity } : line)).filter((line) => line.quantity > 0),
        }));
      },
      removeFromCart: (lineId) => setLocal((prev) => ({ ...prev, cart: prev.cart.filter((line) => line.lineId !== lineId) })),
      clearCart: (lineIds) =>
        setLocal((prev) => ({
          ...prev,
          cart: lineIds ? prev.cart.filter((line) => !lineIds.includes(line.lineId)) : [],
        })),
      toggleFavorite: (id) =>
        setLocal((prev) => ({
          ...prev,
          favorites: prev.favorites.includes(id) ? prev.favorites.filter((item) => item !== id) : [...prev.favorites, id],
        })),
      saveProfile: (profile) => {
        setLocal((prev) => ({ ...prev, profile }));
        toast("Votre profil est enregistré.");
      },
      saveAddress: (address) => {
        setLocal((prev) => ({
          ...prev,
          addresses: prev.addresses.some((item) => item.id === address.id)
            ? prev.addresses.map((item) => (item.id === address.id ? address : item))
            : [...prev.addresses, address],
        }));
        toast("Adresse enregistrée.");
      },
      removeAddress: (id) => setLocal((prev) => ({ ...prev, addresses: prev.addresses.filter((item) => item.id !== id) })),
      confirmPurchase: ({ customer, delivery, note, promoCode, items }) => {
        if (!customer.firstName || !customer.lastName || !customer.email.includes("@")) {
          throw new Error("Indiquez votre nom et une adresse e-mail.");
        }
        if (!delivery.line1 || !delivery.postalCode || !delivery.city) throw new Error("L'adresse de livraison est incomplète.");
        let subtotal = 0;
        const lines = items.map((line) => {
          const product = find(line.productId);
          if (!product || product.availability === "indisponible") throw new Error("Une pièce n'est plus disponible.");
          if (product.availability === "en_stock" && line.quantity > product.stock) {
            throw new Error(`Il reste ${product.stock} exemplaire(s) de ${product.name}.`);
          }
          subtotal += product.price * line.quantity;
          return {
            productId: product.id,
            name: product.name,
            color: line.color,
            quantity: line.quantity,
            unitPrice: product.price,
            image: product.images[0],
          };
        });
        const code = promoCode.trim().toUpperCase();
        const promo = seed.promotions.find((item) => item.active && item.code === code);
        if (code && !promo) throw new Error("Ce code n'est pas reconnu.");
        const discount = promo ? discountAmount(subtotal, promo.percent) : 0;
        const shipping = purchaseShipping(subtotal);
        const order: Order = {
          id: uid("cmd"),
          createdAt: new Date().toISOString(),
          email: customer.email.toLowerCase(),
          customer,
          items: lines,
          delivery,
          shipping,
          discount,
          promoCode: promo?.code,
          total: subtotal - discount + shipping,
          status: "confirmee",
          note,
        };
        setLocal((prev) => ({ ...prev, orders: [order, ...prev.orders], profile: customer }));
        return order;
      },
      confirmRental: () => {
        throw new Error("LUMA vend uniquement du mobilier neuf.");
      },
      confirmReservation: () => {
        throw new Error("LUMA vend uniquement du mobilier neuf.");
      },
      confirmQuote: (input) => {
        if (!input.firstName || !input.lastName || !input.email.includes("@") || !input.phone || !input.address) {
          throw new Error("Complétez le nom, l'e-mail, le téléphone et l'adresse.");
        }
        if (!input.items.length) throw new Error("Ajoutez au moins une pièce.");
        const quote: Quote = { ...input, id: uid("dev"), createdAt: new Date().toISOString(), status: "nouveau" };
        setLocal((prev) => ({
          ...prev,
          quotes: [quote, ...prev.quotes],
          profile: {
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            phone: input.phone,
            company: input.company,
          },
        }));
        return quote;
      },
    };
  }, [catalog, local, notice, ready, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const store = useContext(Ctx);
  if (!store) throw new Error("Store LUMA introuvable.");
  return store;
}
