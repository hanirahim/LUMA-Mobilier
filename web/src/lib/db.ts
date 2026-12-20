import fs from "fs";
import path from "path";
import { clearFirebaseCatalog, firebaseConfigured, readFirebase, updateFirebase } from "./firebase-store";
import { createSeed } from "./seed";
import type { Database } from "./types";

const file = path.join(process.cwd(), "data", "db.json");

let queue: Promise<unknown> = Promise.resolve();

/** Where the site keeps its data: Firebase when its keys are set, else a local JSON file. */
export function storageKind() {
  return firebaseConfigured() ? "firebase" : "fichier";
}

function readFile(): Database {
  if (!fs.existsSync(file)) {
    const initial = createSeed();
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(initial, null, 2), "utf8");
    } catch {
      // Read-only disk (Vercel without Firebase keys): the catalogue is still shown from the seed.
    }
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Database;
  parsed.newsletter ??= [];
  parsed.contacts ??= [];
  parsed.rentals ??= [];
  parsed.reservations ??= [];
  return parsed;
}

function writeFile(db: Database) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(db, null, 2), "utf8");
}

export async function readDb(): Promise<Database> {
  if (firebaseConfigured()) return readFirebase();
  return readFile();
}

export function updateDb<T>(mutator: (db: Database) => T): Promise<T> {
  if (firebaseConfigured()) return updateFirebase(mutator);
  const run = queue.then(() => {
    const db = readFile();
    const result = mutator(db);
    writeFile(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** Removes every piece, after saving a copy (Firebase node or JSON file next to the data). */
export async function clearCatalog() {
  if (firebaseConfigured()) return clearFirebaseCatalog();
  const stamp = new Date().toISOString().replace(/[.:]/g, "-");
  const backup = path.join(process.cwd(), "data", `sauvegarde-catalogue-${stamp}.json`);
  const count = await updateDb((db) => {
    const keep = new Set(createSeed().products.map((product) => product.id));
    const removed = db.products.filter((product) => !keep.has(product.id));
    fs.writeFileSync(backup, JSON.stringify(removed, null, 2), "utf8");
    db.products = db.products.filter((product) => keep.has(product.id));
    return removed.length;
  });
  return { count, backup: path.relative(process.cwd(), backup) };
}

export function publicCatalog(db: Database) {
  return {
    products: db.products.map((product) => {
      const published = { ...product };
      delete published.source;
      delete published.model3dJob;
      return published;
    }),
    categories: db.categories,
    reviews: db.reviews.filter((review) => review.status === "publie"),
    promotions: db.promotions.filter((promotion) => promotion.active).map((promotion) => ({
      id: promotion.id,
      label: promotion.label,
      percent: promotion.percent,
    })),
  };
}
