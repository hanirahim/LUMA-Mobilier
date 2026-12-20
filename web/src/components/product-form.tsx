"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/components/store";
import { Button, Field, Select, TextArea } from "@/components/ui";
import { availabilityLabel, categoryLabel, euroCents } from "@/lib/format";
import { COST_VAT_RATE, costBreakdown, marginAt, sellingPrice } from "@/lib/pricing";
import type { AlibabaDraft } from "@/lib/alibaba-page";
import type { MarketCheck } from "@/lib/market-check";
import { collections } from "@/lib/catalog";
import type { Availability, CategoryId, CollectionId, Product, ProductColor } from "@/lib/types";

const blank = (): Product => ({
  id: "",
  slug: "",
  name: "",
  category: "chaises",
  price: 0,
  rentPerDay: 0,
  description: "",
  details: "",
  dimensions: { largeur: 0, hauteur: 0, profondeur: 0 },
  materials: [],
  colors: [{ name: "Écru", hex: "#F3EDE3" }],
  images: [""],
  availability: "en_stock",
  stock: 1,
  popular: false,
  isNew: true,
});

export function ProductForm({ id }: { id?: string }) {
  const { adminData, products, adminFetch, refreshAdmin, refreshCatalog, toast } = useStore();
  const existing = adminData?.products.find((product) => product.id === id) ?? products.find((product) => product.id === id);
  const router = useRouter();
  const [form, setForm] = useState<Product>(existing ? { ...existing, colors: [...existing.colors], images: [...existing.images] } : blank());
  const [materials, setMaterials] = useState(existing?.materials.join(", ") ?? "");
  const [specs, setSpecs] = useState(specsToText(existing?.specs));
  const [error, setError] = useState("");
  const [check, setCheck] = useState<MarketCheck | null>(null);
  const [pending, setPending] = useState(false);

  function patch(partial: Partial<Product>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function setSource(partial: Partial<NonNullable<Product["source"]>>) {
    setForm((current) => ({
      ...current,
      source: {
        marketplace: "Alibaba",
        url: "",
        wholesale: "",
        ...current.source,
        ...partial,
      },
    }));
  }

  function setCost(key: "purchase" | "transport", raw: string) {
    const amount = raw === "" ? undefined : Number(raw);
    setForm((current) => {
      const source = {
        marketplace: "Alibaba" as const,
        url: "",
        wholesale: "",
        ...current.source,
        [key]: amount,
      };
      const purchase = Number(source.purchase);
      const transport = Number(source.transport);
      const price = Number.isFinite(purchase) && Number.isFinite(transport) ? sellingPrice(purchase, transport, source.europe) : current.price;
      return { ...current, price, source };
    });
  }

  function applyDraft(draft: AlibabaDraft) {
    setForm((current) => {
      const source = { ...current.source, ...draft.source, supplier: current.source?.supplier, transport: current.source?.transport };
      const purchase = Number(source.purchase);
      const transport = Number(source.transport);
      return {
        ...current,
        name: current.name || draft.name,
        category: current.id ? current.category : (guessCategory(draft.source.subject ?? draft.name) ?? current.category),
        details: current.details.trim() ? current.details : draft.details,
        images: draft.images.length ? draft.images : current.images,
        price: Number.isFinite(purchase) && Number.isFinite(transport) ? sellingPrice(purchase, transport, source.europe) : current.price,
        dimensions:
          draft.dimensions && !(current.dimensions.largeur || current.dimensions.hauteur || current.dimensions.profondeur)
            ? draft.dimensions
            : current.dimensions,
        source,
      };
    });
    if (draft.materials.length && !materials.trim()) setMaterials(draft.materials.join(", "));
    if (draft.specs.length) setSpecs(specsToText(draft.specs));
  }

  function setColor(index: number, partial: Partial<ProductColor>) {
    patch({ colors: form.colors.map((color, i) => (i === index ? { ...color, ...partial } : color)) });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setCheck(null);
    const payload: Product = {
      ...form,
      materials: materials.split(",").map((item) => item.trim()).filter(Boolean),
      specs: textToSpecs(specs),
      images: form.images.map((image) => image.trim()).filter(Boolean),
      colors: form.colors.filter((color) => color.name.trim()),
    };
    const response = await adminFetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(data.error || "La pièce n'a pas été enregistrée.");
      if (data.check) setCheck(data.check as MarketCheck);
      return;
    }
    await refreshAdmin();
    await refreshCatalog();
    toast(id ? "Pièce mise à jour." : "Pièce ajoutée au catalogue.");
    router.push("/admin/produits");
  }

  return (
    <form onSubmit={save} className="grid max-w-3xl gap-4">
      <h1 className="font-serif text-5xl">{id ? "Modifier la pièce" : "Nouvelle pièce"}</h1>
      <AlibabaImport initialUrl={form.source?.url ?? ""} onDraft={applyDraft} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nom" value={form.name} onChange={(event) => patch({ name: event.target.value })} required />
        <Select label="Catégorie" value={form.category} onChange={(event) => patch({ category: event.target.value as CategoryId })}>
          {Object.entries(categoryLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          label="Collection"
          value={form.collection ?? ""}
          onChange={(event) => patch({ collection: (event.target.value || undefined) as CollectionId | undefined })}
        >
          <option value="">Automatique (selon les matières)</option>
          {collections.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
        <Field label="Prix de vente (€)" className="[&_input]:font-medium" type="number" min={0} value={form.price} onChange={(event) => patch({ price: Number(event.target.value) })} required />
        <Field label="Lien Alibaba" className="sm:col-span-2" value={form.source?.url ?? ""} onChange={(event) => setSource({ url: event.target.value })} placeholder="https://www.alibaba.com/product-detail/…" />
        <Field label="Fournisseur" value={form.source?.supplier?.name ?? ""} onChange={(event) => setSource({ supplier: { name: event.target.value, storeUrl: form.source?.supplier?.storeUrl, origin: form.source?.supplier?.origin } })} placeholder="Evergo Furniture" />
        <Field label="Origine" value={form.source?.supplier?.origin ?? ""} onChange={(event) => setSource({ supplier: { name: form.source?.supplier?.name ?? "", storeUrl: form.source?.supplier?.storeUrl, origin: event.target.value } })} placeholder="Guangdong, Chine" />
        <Field label="Boutique Alibaba" className="sm:col-span-2" value={form.source?.supplier?.storeUrl ?? ""} onChange={(event) => setSource({ supplier: { name: form.source?.supplier?.name ?? "", storeUrl: event.target.value, origin: form.source?.supplier?.origin } })} placeholder="https://evergofurniture.en.alibaba.com/" />
        <Field label="Titre fournisseur" className="sm:col-span-2" value={form.source?.subject ?? ""} onChange={(event) => setSource({ subject: event.target.value })} />
        <Field label="Prix d'achat (€)" className="[&_input]:font-medium [&_input]:text-red-700" type="number" min={0} step="0.01" value={form.source?.purchase ?? ""} onChange={(event) => setCost("purchase", event.target.value)} />
        <Field label="Transport (€)" className="[&_input]:font-medium [&_input]:text-red-700" type="number" min={0} step="0.01" value={form.source?.transport ?? ""} onChange={(event) => setCost("transport", event.target.value)} />
        <Field label="Minimum de commande" type="number" min={1} value={form.source?.moq ?? ""} onChange={(event) => setSource({ moq: Number(event.target.value) })} />
        <Field label="Prix d'achat, tel que publié" value={form.source?.wholesale ?? ""} onChange={(event) => setSource({ wholesale: event.target.value })} />
        {form.source?.purchase != null && form.source.transport != null ? (
          <p className="sm:col-span-2 text-sm font-medium text-red-700">
            Prix d’achat {euroCents(form.source.purchase)} · transport {euroCents(form.source.transport)} · frais {euroCents(costBreakdown(form.source.purchase, form.source.transport).fees)} · marge {Math.round(marginAt(form.price, form.source.purchase, form.source.transport) * 100)} % · TVA {COST_VAT_RATE * 100} %
            {form.source.europe ? ` · prix Europe ${euroCents(form.source.europe)} (le prix ne le dépasse jamais)` : ""}
          </p>
        ) : form.source?.wholesale ? (
          <p className="sm:col-span-2 text-sm font-medium text-red-700">Prix d’achat · {form.source.wholesale}</p>
        ) : null}
        <Field label="Stock" type="number" min={0} value={form.stock} onChange={(event) => patch({ stock: Number(event.target.value) })} />
        <Select label="Disponibilité" value={form.availability} onChange={(event) => patch({ availability: event.target.value as Availability })}>
          {Object.entries(availabilityLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <TextArea label="Description" value={form.description} onChange={(event) => patch({ description: event.target.value })} />
      <TextArea label="Texte long" value={form.details} onChange={(event) => patch({ details: event.target.value })} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Largeur (cm)" type="number" value={form.dimensions.largeur} onChange={(event) => patch({ dimensions: { ...form.dimensions, largeur: Number(event.target.value) } })} />
        <Field label="Hauteur (cm)" type="number" value={form.dimensions.hauteur} onChange={(event) => patch({ dimensions: { ...form.dimensions, hauteur: Number(event.target.value) } })} />
        <Field label="Profondeur (cm)" type="number" value={form.dimensions.profondeur} onChange={(event) => patch({ dimensions: { ...form.dimensions, profondeur: Number(event.target.value) } })} />
      </div>
      <Field label="Matières, séparées par des virgules" value={materials} onChange={(event) => setMaterials(event.target.value)} />
      <TextArea
        label="Caractéristiques, une par ligne (Nom : valeur)"
        className="[&_textarea]:min-h-48"
        value={specs}
        onChange={(event) => setSpecs(event.target.value)}
        placeholder={"Matériau : Velours\nStyle : Moderne"}
      />
      <fieldset>
        <legend className="text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Couleurs</legend>
        <div className="mt-3 space-y-2">
          {form.colors.map((color, index) => (
            <div key={index} className="grid grid-cols-[1fr_8rem_auto] gap-2">
              <input value={color.name} onChange={(event) => setColor(index, { name: event.target.value })} className="h-12 rounded-2xl border border-sand px-4 text-sm" placeholder="Nom" />
              <input value={color.hex} onChange={(event) => setColor(index, { hex: event.target.value })} className="h-12 rounded-2xl border border-sand px-4 text-sm" placeholder="#E7DED1" />
              <button type="button" className="text-sm text-ink/50" onClick={() => patch({ colors: form.colors.filter((_, i) => i !== index) })}>
                Retirer
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="mt-2 text-sm underline" onClick={() => patch({ colors: [...form.colors, { name: "", hex: "#E7DED1" }] })}>
          Ajouter une couleur
        </button>
      </fieldset>
      <fieldset>
        <legend className="text-[0.72rem] uppercase tracking-[0.16em] text-ink/55">Photos</legend>
        <div className="mt-3 space-y-3">
          {form.images.map((image, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[6rem_1fr_auto]">
              {image ? <img src={image} alt="" className="h-16 w-24 rounded-xl object-cover" /> : <div className="h-16 w-24 rounded-xl bg-sand" />}
              <input
                value={image}
                onChange={(event) => patch({ images: form.images.map((item, i) => (i === index ? event.target.value : item)) })}
                className="h-12 rounded-2xl border border-sand px-4 text-sm"
                placeholder="https://"
              />
              <div className="flex gap-2">
                <button type="button" className="text-sm" onClick={() => move(index, -1)} disabled={index === 0}>
                  Monter
                </button>
                <button type="button" className="text-sm text-ink/50" onClick={() => patch({ images: form.images.filter((_, i) => i !== index) })}>
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="mt-2 text-sm underline" onClick={() => patch({ images: [...form.images, ""] })}>
          Ajouter une photo
        </button>
      </fieldset>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={form.popular} onChange={(event) => patch({ popular: event.target.checked })} />
        Produit populaire
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={form.isNew} onChange={(event) => patch({ isNew: event.target.checked })} />
        Nouvelle collection
      </label>
      {error ? <p className="text-sm text-wood">{error}</p> : null}
      {check?.offers.length ? (
        <ul className="grid gap-1 rounded-xl bg-white/70 p-3 text-sm">
          {check.offers.map((offer) => (
            <li key={offer.url} className="flex justify-between gap-3">
              <a href={offer.url} target="_blank" rel="noreferrer" className="truncate underline-offset-4 hover:underline">
                {offer.site} · {offer.name}
              </a>
              <span className="shrink-0">{euroCents(offer.price)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button href="/admin/produits" variant="ghost">
          Annuler
        </Button>
      </div>
    </form>
  );

  function move(index: number, direction: number) {
    const next = [...form.images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    patch({ images: next });
  }
}

function specsToText(specs?: Product["specs"]) {
  return (specs ?? []).map((spec) => `${spec.name} : ${spec.value}`).join("\n");
}

function textToSpecs(raw: string): NonNullable<Product["specs"]> {
  return raw
    .split("\n")
    .map((line) => {
      const at = line.indexOf(":");
      return at < 0 ? { name: "", value: "" } : { name: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
    })
    .filter((spec) => spec.name && spec.value);
}

function guessCategory(text: string): CategoryId | undefined {
  const value = text.toLowerCase();
  if (/tabouret|bar stool|stool/.test(value)) return "tabourets";
  if (/matelas|mattress/.test(value)) return "matelas";
  if (/\blit\b|bed\b|tête de lit|headboard/.test(value)) return "lits";
  if (/canap[ée]|sofa|banquette|couch|loveseat/.test(value)) return "canapes";
  if (/table/.test(value)) return "tables";
  if (/fauteuil|armchair|lounge chair|accent chair|recliner/.test(value)) return "fauteuils";
  if (/chaise|chair/.test(value)) return "chaises";
  return undefined;
}

function AlibabaImport({ initialUrl, onDraft }: { initialUrl: string; onDraft: (draft: AlibabaDraft) => void }) {
  const { adminFetch } = useStore();
  const [url, setUrl] = useState(initialUrl);
  const [html, setHtml] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function run() {
    setPending(true);
    setMessage("");
    const response = await adminFetch("/api/admin/alibaba/import", {
      method: "POST",
      body: JSON.stringify({ url, ...(html.trim() ? { html } : {}) }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setMessage(data.error || "La fiche n'a pas pu être lue.");
      if (/code source/.test(String(data.error))) setShowPaste(true);
      return;
    }
    const draft = data as AlibabaDraft;
    onDraft(draft);
    setHtml("");
    setShowPaste(false);
    setMessage(`Fiche importée : ${draft.images.length} photo(s). Vérifiez le nom, le prix d'achat et le transport, puis enregistrez.`);
  }

  return (
    <section className="rounded-[1.2rem] border border-sand bg-white p-5">
      <h2 className="font-serif text-2xl">Importer depuis Alibaba</h2>
      <p className="mt-1 text-sm font-light text-ink/65">Collez le lien d’une fiche produit : le titre, les photos, les caractéristiques et le prix fournisseur remplissent le formulaire.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <Field label="Lien de la fiche" className="min-w-0 flex-1" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://www.alibaba.com/product-detail/…" />
        <Button type="button" disabled={pending || !url.trim()} onClick={() => void run()}>
          {pending ? "Lecture…" : "Importer"}
        </Button>
      </div>
      {showPaste ? (
        <TextArea
          label="Code source de la page (Ctrl+U dans le navigateur, puis tout copier)"
          className="mt-3"
          value={html}
          onChange={(event) => setHtml(event.target.value)}
        />
      ) : (
        <button type="button" className="mt-2 text-xs text-ink/50 underline" onClick={() => setShowPaste(true)}>
          Alibaba bloque la lecture ? Coller le code source de la page
        </button>
      )}
      {message ? <p className="mt-3 text-sm text-wood">{message}</p> : null}
    </section>
  );
}
