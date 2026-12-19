import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getDatabase, type Database as FirebaseDatabase } from "firebase-admin/database";
import { catalogueFixes, withFixes } from "./catalogue-fixes";
import { createSeed, withLayout } from "./seed";
import type { Database, Product } from "./types";

/**
 * Bump when seed.ts gains pieces that existing Firebase databases should receive.
 * Pieces already in Firebase (or deleted from the atelier) are left as they are.
 */
export const SEED_VERSION = 11;
/** From this version on, seed pieces follow `catalogueLayout` (department, collection, cover photo). */
const LAYOUT_VERSION = 9;
/** From this version on, pieces carry the corrections of `catalogueFixes` (checked against Alibaba). */
const FIXES_VERSION = 11;

const CATEGORY_ORDER = ["chaises", "fauteuils", "canapes", "tabourets", "tables", "lits", "matelas"];

type Tree = {
  catalog?: {
    products?: Record<string, Omit<Product, "source">>;
    productOrder?: string[];
    categories?: Record<string, Database["categories"][number]>;
    reviews?: Record<string, Database["reviews"][number]>;
    offers?: Record<string, { id: string; label: string; percent: number }>;
  };
  atelier?: {
    sources?: Record<string, NonNullable<Product["source"]>>;
    removedProducts?: Record<string, true>;
    seedVersion?: number;
    backups?: Record<string, unknown>;
    promotions?: Record<string, Database["promotions"][number]>;
    orders?: Record<string, Database["orders"][number]>;
    quotes?: Record<string, Database["quotes"][number]>;
    rentals?: Record<string, Database["rentals"][number]>;
    reservations?: Record<string, Database["reservations"][number]>;
    reviews?: Record<string, Database["reviews"][number]>;
    contacts?: Record<string, Database["contacts"][number]>;
    newsletter?: string[] | Record<string, string>;
    settings?: Database["settings"];
  };
};

export function firebaseConfigured() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY &&
      process.env.FIREBASE_DATABASE_URL,
  );
}

let database: FirebaseDatabase | null = null;

function rtdb() {
  if (database) return database;
  const app =
    getApps().find((item) => item.name === "luma") ??
    initializeApp(
      {
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
        }),
        databaseURL: process.env.FIREBASE_DATABASE_URL,
      },
      "luma",
    );
  database = getDatabase(app);
  return database;
}

/** Firebase drops empty arrays and turns 0..n keys into arrays: read lists back safely. */
function list<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value.filter((item) => item != null) as T[];
  if (value && typeof value === "object") return Object.values(value as Record<string, T>);
  return [];
}

function byId<T extends { id: string }>(items: T[]) {
  const map: Record<string, T> = {};
  for (const item of items) map[item.id] = item;
  return map;
}

function newestFirst<T extends { createdAt: string }>(items: T[]) {
  return items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function withItems<T extends { items: unknown }>(entry: T): T {
  return { ...entry, items: list(entry.items) };
}

/** Orders keep nested lists (supplier check, supplier orders) that Firebase may store as objects. */
function readOrder(entry: Database["orders"][number]): Database["orders"][number] {
  const order = withItems(entry);
  if (order.statusHistory) order.statusHistory = list(order.statusHistory);
  if (order.supplierCheck) {
    order.supplierCheck = {
      ...order.supplierCheck,
      lines: list<NonNullable<typeof order.supplierCheck>["lines"][number]>(order.supplierCheck.lines).map((line) => ({ ...line, issues: list(line.issues) })),
    };
  }
  if (order.supplierOrders) {
    order.supplierOrders = list<NonNullable<typeof order.supplierOrders>[number]>(order.supplierOrders).map((supplierOrder) => ({
      ...supplierOrder,
      lines: list(supplierOrder.lines),
      history: list(supplierOrder.history),
    }));
  }
  return order;
}

function readProduct(raw: Omit<Product, "source">, source?: Product["source"]): Product {
  return {
    ...raw,
    materials: list(raw.materials),
    colors: list(raw.colors),
    images: list(raw.images),
    ...(raw.specs ? { specs: list(raw.specs) } : {}),
    dimensions: raw.dimensions ?? { largeur: 0, hauteur: 0, profondeur: 0 },
    ...(source ? { source: { ...source, ...(source.attributes ? { attributes: list(source.attributes) } : {}) } } : {}),
  };
}

export function fromTree(tree: Tree): Database {
  const catalog = tree.catalog ?? {};
  const atelier = tree.atelier ?? {};
  const raw = catalog.products ?? {};
  const order = list<string>(catalog.productOrder);
  const ids = [...order.filter((id) => raw[id]), ...Object.keys(raw).filter((id) => !order.includes(id))];
  return {
    products: ids.map((id) => readProduct(raw[id], atelier.sources?.[id])),
    categories: list<Database["categories"][number]>(catalog.categories).sort(
      (a, b) => CATEGORY_ORDER.indexOf(a.id) - CATEGORY_ORDER.indexOf(b.id),
    ),
    reviews: newestFirst(list(atelier.reviews)),
    promotions: list(atelier.promotions),
    orders: newestFirst(list<Database["orders"][number]>(atelier.orders).map(readOrder)),
    rentals: newestFirst(list<Database["rentals"][number]>(atelier.rentals).map(withItems)),
    reservations: newestFirst(list(atelier.reservations)),
    quotes: newestFirst(list<Database["quotes"][number]>(atelier.quotes).map(withItems)),
    newsletter: list(atelier.newsletter),
    contacts: newestFirst(list(atelier.contacts)),
    ...(atelier.settings ? { settings: atelier.settings } : {}),
  };
}

export function toTree(db: Database, previous?: Tree): Tree {
  const products: Record<string, Omit<Product, "source">> = {};
  const sources: Record<string, NonNullable<Product["source"]>> = {};
  for (const product of db.products) {
    const { source, ...published } = product;
    products[product.id] = published;
    if (source) sources[product.id] = source;
  }
  const removed = { ...(previous?.atelier?.removedProducts ?? {}) };
  for (const id of Object.keys(previous?.catalog?.products ?? {})) {
    if (!products[id]) removed[id] = true;
  }
  for (const id of Object.keys(products)) delete removed[id];
  const offers: Record<string, { id: string; label: string; percent: number }> = {};
  for (const promotion of db.promotions) {
    if (promotion.active) offers[promotion.id] = { id: promotion.id, label: promotion.label, percent: promotion.percent };
  }
  // JSON round trip drops undefined values, which Firebase refuses.
  const next: Tree = JSON.parse(
    JSON.stringify({
      catalog: {
        products,
        productOrder: db.products.map((product) => product.id),
        categories: byId(db.categories),
        reviews: byId(db.reviews.filter((review) => review.status === "publie")),
        offers,
      },
      atelier: {
        sources,
        removedProducts: removed,
        seedVersion: Math.max(SEED_VERSION, previous?.atelier?.seedVersion ?? 0),
        promotions: byId(db.promotions),
        orders: byId(db.orders),
        quotes: byId(db.quotes),
        rentals: byId(db.rentals),
        reservations: byId(db.reservations),
        reviews: byId(db.reviews),
        contacts: byId(db.contacts),
        newsletter: db.newsletter,
        ...(db.settings ? { settings: db.settings } : {}),
      },
    }),
  );
  // Keep every node this code does not manage (backups, data written by the app…).
  return {
    ...(previous ?? {}),
    catalog: { ...(previous?.catalog ?? {}), ...next.catalog },
    atelier: { ...(previous?.atelier ?? {}), ...next.atelier },
  };
}

/** Adds the seed pieces a Firebase database has never seen, without touching edited or deleted ones. */
function withNewSeedPieces(db: Database, tree: Tree) {
  if ((tree.atelier?.seedVersion ?? 0) >= SEED_VERSION) return db;
  const seed = createSeed();
  const known = new Set([...db.products.map((p) => p.id), ...Object.keys(tree.atelier?.removedProducts ?? {})]);
  const added = seed.products.filter((product) => !known.has(product.id));
  const seedSpecs = new Map(seed.products.map((product) => [product.id, product.specs]));
  const products = db.products.map((product) =>
    product.specs?.length || !seedSpecs.get(product.id)?.length ? product : { ...product, specs: seedSpecs.get(product.id) },
  );
  const categories = seed.categories.filter((category) => !db.categories.some((item) => item.id === category.id));
  let all = [...added, ...products];
  if ((tree.atelier?.seedVersion ?? 0) < LAYOUT_VERSION) {
    // One-time reorganisation of the shop: pieces already stored take the layout of the seed (department, collection, photos, fixes).
    all = all.map(withLayout);
    const rank = new Map(seed.products.map((product, index) => [product.id, index]));
    all.sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  }
  if ((tree.atelier?.seedVersion ?? 0) < FIXES_VERSION) {
    // One-time corrections, also for the pieces added from the atelier (not in the seed).
    all = all.map((product) => (catalogueFixes[product.id] ? withFixes(product) : product));
  }
  return { ...db, products: all, categories: [...db.categories, ...categories] };
}

export async function readFirebase(): Promise<Database> {
  const snapshot = await rtdb().ref().get();
  const tree = (snapshot.val() ?? null) as Tree | null;
  if (!tree) return createSeed();
  return withNewSeedPieces(fromTree(tree), tree);
}

export async function updateFirebase<T>(mutator: (db: Database) => T): Promise<T> {
  let result: T | undefined;
  let failure: unknown = null;
  const outcome = await rtdb()
    .ref()
    .transaction((current: Tree | null) => {
      // The first call may run on an empty local cache: the server rejects it and retries with the real data.
      const tree = current ?? null;
      const db = tree ? withNewSeedPieces(fromTree(tree), tree) : createSeed();
      try {
        result = mutator(db);
        failure = null;
      } catch (error) {
        failure = error;
        // On an empty local cache the piece looked for is not there yet ("Pièce introuvable") :
        // send no change so the server answers with the real data and the transaction runs again.
        if (!tree) return null;
        return; // abort: nothing is written
      }
      return toTree(db, tree ?? undefined);
    });
  if (failure) throw failure;
  if (!outcome.committed) throw new Error("L'enregistrement n'a pas abouti, réessayez.");
  return result as T;
}

/** Empties the catalogue and keeps a copy of every piece under atelier/backups/<date>. */
export async function clearFirebaseCatalog() {
  const stamp = new Date().toISOString().replace(/[.:]/g, "-");
  // The pieces of the current seed (the new selection) stay: only older pieces are removed.
  const keep = new Set(createSeed().products.map((product) => product.id));
  let count = 0;
  const outcome = await rtdb()
    .ref()
    .transaction((current: Tree | null) => {
      if (!current) return current;
      const products = current.catalog?.products ?? {};
      const removedIds = Object.keys(products).filter((id) => !keep.has(id));
      count = removedIds.length;
      const removed: Record<string, true> = { ...(current.atelier?.removedProducts ?? {}) };
      for (const id of removedIds) removed[id] = true;
      const pick = <T,>(record: Record<string, T> | undefined, ids: (id: string) => boolean) =>
        Object.fromEntries(Object.entries(record ?? {}).filter(([id]) => ids(id)));
      return {
        ...current,
        catalog: {
          ...current.catalog,
          products: pick(products, (id) => keep.has(id)),
          productOrder: list<string>(current.catalog?.productOrder).filter((id) => keep.has(id)),
        },
        atelier: {
          ...current.atelier,
          sources: pick(current.atelier?.sources, (id) => keep.has(id)),
          removedProducts: removed,
          backups: {
            ...(current.atelier?.backups ?? {}),
            [`catalogue-${stamp}`]: {
              products: pick(products, (id) => !keep.has(id)),
              productOrder: list<string>(current.catalog?.productOrder).filter((id) => !keep.has(id)),
              sources: pick(current.atelier?.sources, (id) => !keep.has(id)),
            },
          },
        },
      };
    });
  if (!outcome.committed) throw new Error("Le catalogue n'a pas pu être vidé, réessayez.");
  return { count, backup: `atelier/backups/catalogue-${stamp}` };
}
