import { createSeed } from "@/lib/seed";
import type { CartItem, Order, Product, Profile, Rental, Reservation, Quote, Address } from "@/lib/types";
import { uid } from "@/lib/format";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { notifyNow, pushToken } from "@/lib/notifications";
import { euro, orderStatusLabel } from "@/lib/format";

const KEY = "luma-mobile-v1";
const CATALOG_KEY = "luma-catalog-v1";
const seed = createSeed();

/** The site's address: the app reads the same catalogue (Firebase) as the site through its API. */
export const API_URL = (process.env.EXPO_PUBLIC_LUMA_API_URL ?? "https://web-hani-f526.vercel.app").replace(/\/$/, "");

/** What the site has switched on (keys set on Vercel). */
export type Features = { reviewPhotos: boolean; onlinePayment: boolean };

type Catalog = {
  products: Product[];
  categories: typeof seed.categories;
  reviews: typeof seed.reviews;
  features: Features;
};

const builtIn: Catalog = {
  products: seed.products,
  categories: seed.categories,
  reviews: seed.reviews.filter((review) => review.status === "publie"),
  features: { reviewPhotos: false, onlinePayment: false },
};

/** A favourite as it was last seen, to notice a price drop or a return in stock. */
type Watched = { price: number; availability: Product["availability"] };

export type FavoriteAlert = {
  id: string;
  productId: string;
  kind: "prix" | "stock";
  text: string;
  createdAt: string;
  seen: boolean;
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api/${path}`, {
    ...init,
    headers: { Accept: "application/json", "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Le service ne répond pas, réessayez dans un instant.");
  return data;
}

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
    features: {
      reviewPhotos: Boolean(value.features?.reviewPhotos),
      onlinePayment: Boolean(value.features?.onlinePayment),
    },
  };
}

const emptyProfile: Profile = { firstName: "", lastName: "", email: "", phone: "", company: "" };

type Local = {
  cart: CartItem[];
  favorites: string[];
  watched: Record<string, Watched>;
  alerts: FavoriteAlert[];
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
  watched: {},
  alerts: [],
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
  features: Features;
  cart: CartItem[];
  favorites: string[];
  alerts: FavoriteAlert[];
  profile: Profile;
  addresses: Address[];
  orders: Order[];
  rentals: Rental[];
  reservations: Reservation[];
  quotes: Quote[];
  notice: string | null;
  markAlertsSeen: () => void;
  refreshOrders: () => Promise<void>;
  payOrder: (order: Order) => Promise<string>;
  sendReview: (input: {
    productId: string;
    author: string;
    city: string;
    email: string;
    rating: number;
    text: string;
    photos: string[];
  }) => Promise<void>;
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
  }) => Promise<Order>;
  confirmRental: (input: {
    customer: Profile;
    delivery: Address;
    pickup: Address;
    note: string;
    items: CartItem[];
  }) => Rental;
  confirmReservation: (input: Omit<Reservation, "id" | "createdAt" | "status" | "productName"> & { productName: string }) => void;
  confirmQuote: (input: Omit<Quote, "id" | "createdAt" | "status">) => Promise<Quote>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [local, setLocal] = useState<Local>(emptyLocal);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<Catalog>(builtIn);
  const [live, setLive] = useState(false);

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
            setLive(true);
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

  // Favourite alerts: once the live catalogue is in, compare each favourite with how it was last seen.
  const compared = useRef(false);
  useEffect(() => {
    if (!ready || !live || compared.current) return;
    compared.current = true;
    const fresh: FavoriteAlert[] = [];
    const watched: Record<string, Watched> = {};
    for (const id of local.favorites) {
      const product = catalog.products.find((item) => item.id === id);
      if (!product) continue;
      const before = local.watched[id];
      watched[id] = { price: product.price, availability: product.availability };
      if (!before) continue;
      const at = new Date().toISOString();
      if (product.price < before.price) {
        fresh.push({
          id: uid("alr"),
          productId: id,
          kind: "prix",
          text: `${product.name} passe de ${euro(before.price)} à ${euro(product.price)}.`,
          createdAt: at,
          seen: false,
        });
      }
      if (before.availability === "indisponible" && product.availability !== "indisponible") {
        fresh.push({ id: uid("alr"), productId: id, kind: "stock", text: `${product.name} est de nouveau disponible.`, createdAt: at, seen: false });
      }
    }
    setLocal((prev) => ({ ...prev, watched: { ...prev.watched, ...watched }, alerts: [...fresh, ...prev.alerts].slice(0, 30) }));
    for (const alert of fresh) {
      const product = catalog.products.find((item) => item.id === alert.productId);
      void notifyNow(alert.kind === "prix" ? "Baisse de prix" : "De retour en stock", alert.text, { slug: product?.slug ?? "" });
    }
  }, [catalog, live, local.favorites, local.watched, ready]);

  // Order tracking: ask the site for the latest status of each order placed from this phone.
  const ordersRef = useRef(local.orders);
  ordersRef.current = local.orders;
  const refreshOrders = useCallback(async () => {
    const current = ordersRef.current;
    const updated = await Promise.all(
      current.map((order) =>
        api<Order>(`orders/${encodeURIComponent(order.id)}?email=${encodeURIComponent(order.email)}`).catch(() => order),
      ),
    );
    const moved = updated.filter((order, index) => order.status !== current[index].status);
    setLocal((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => updated.find((item) => item.id === order.id) ?? order),
    }));
    if (moved.length === 1) toast(`Commande ${moved[0].id} : ${orderStatusLabel[moved[0].status]}.`);
    if (moved.length > 1) toast(`${moved.length} commandes ont avancé.`);
  }, [toast]);

  const refreshedOnce = useRef(false);
  useEffect(() => {
    if (!ready || refreshedOnce.current || !local.orders.length) return;
    refreshedOnce.current = true;
    void refreshOrders();
  }, [local.orders.length, ready, refreshOrders]);

  const value = useMemo<Store>(() => {
    const find = (id: string) => catalog.products.find((product) => product.id === id);

    return {
      ready,
      products: catalog.products,
      categories: catalog.categories,
      reviews: catalog.reviews,
      features: catalog.features,
      ...local,
      markAlertsSeen: () =>
        setLocal((prev) =>
          prev.alerts.some((alert) => !alert.seen)
            ? { ...prev, alerts: prev.alerts.map((alert) => ({ ...alert, seen: true })) }
            : prev,
        ),
      refreshOrders,
      payOrder: async (order) => {
        const { url } = await api<{ url: string }>(`orders/${encodeURIComponent(order.id)}/checkout`, {
          method: "POST",
          body: JSON.stringify({ email: order.email }),
        });
        return url;
      },
      sendReview: async (input) => {
        if (!input.author.trim() || input.text.trim().length < 8) throw new Error("Écrivez quelques mots, et votre prénom.");
        if (input.rating < 1 || input.rating > 5) throw new Error("Choisissez une note entre 1 et 5.");
        await api("reviews", { method: "POST", body: JSON.stringify(input) });
      },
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
      toggleFavorite: (id) => {
        const product = find(id);
        setLocal((prev) => {
          if (prev.favorites.includes(id)) {
            const watched = { ...prev.watched };
            delete watched[id];
            return { ...prev, favorites: prev.favorites.filter((item) => item !== id), watched };
          }
          return {
            ...prev,
            favorites: [...prev.favorites, id],
            watched: product ? { ...prev.watched, [id]: { price: product.price, availability: product.availability } } : prev.watched,
          };
        });
      },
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
      confirmPurchase: async ({ customer, delivery, note, promoCode, items }) => {
        if (!customer.firstName || !customer.lastName || !customer.email.includes("@")) {
          throw new Error("Indiquez votre nom et une adresse e-mail.");
        }
        if (!delivery.line1 || !delivery.postalCode || !delivery.city) throw new Error("L'adresse de livraison est incomplète.");
        for (const line of items) {
          const product = find(line.productId);
          if (!product || product.availability === "indisponible") throw new Error("Une pièce n'est plus disponible.");
        }
        // The order goes to the atelier (same base as the site); the phone keeps a copy to follow it.
        const order = await api<Order>("orders", {
          method: "POST",
          body: JSON.stringify({
            customer,
            delivery,
            note,
            promoCode,
            items: items.map((line) => ({ productId: line.productId, quantity: line.quantity, color: line.color })),
            paymentLabel: catalog.features.onlinePayment ? "Carte en ligne" : "Virement",
            pushToken: await pushToken(),
          }),
        });
        setLocal((prev) => ({ ...prev, orders: [order, ...prev.orders.filter((item) => item.id !== order.id)], profile: customer }));
        return order;
      },
      confirmRental: () => {
        throw new Error("LUMA vend uniquement du mobilier neuf.");
      },
      confirmReservation: () => {
        throw new Error("LUMA vend uniquement du mobilier neuf.");
      },
      confirmQuote: async (input) => {
        if (!input.firstName || !input.lastName || !input.email.includes("@") || !input.phone || !input.address) {
          throw new Error("Complétez le nom, l'e-mail, le téléphone et l'adresse.");
        }
        if (!input.items.length) throw new Error("Ajoutez au moins une pièce.");
        const quote = await api<Quote>("quotes", { method: "POST", body: JSON.stringify(input) });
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
  }, [catalog, local, notice, ready, refreshOrders, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const store = useContext(Ctx);
  if (!store) throw new Error("Store LUMA introuvable.");
  return store;
}
