import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, ProductCard, sans, Screen, serif } from "@/components/ui";
import { availabilityLabel, categoryLabel, collectionLabel, fold } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Availability, CategoryId, Product } from "@/lib/types";

const shopOrder: CategoryId[] = ["chaises", "fauteuils", "canapes", "tabourets", "tables", "lits", "matelas"];

const prices = [
  ["", "Tous les prix"],
  ["0-300", "Moins de 300 €"],
  ["300-500", "300 à 500 €"],
  ["500-1000", "500 à 1 000 €"],
  ["1000+", "1 000 € et plus"],
] as const;

const sorts = [
  ["", "Sélection"],
  ["prix-asc", "Prix croissant"],
  ["prix-desc", "Prix décroissant"],
  ["nouveautes", "Nouveautés"],
] as const;

type Filters = { category: string; price: string; color: string; material: string; style: string; availability: string };
const noFilters: Filters = { category: "", price: "", color: "", material: "", style: "", availability: "" };

export default function Catalogue() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ categorie?: string }>();
  const { products, categories } = useStore();
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Filters>({ ...noFilters, category: typeof params.categorie === "string" ? params.categorie : "" });
  const [sort, setSort] = useState("");
  const [open, setOpen] = useState(false);

  // A link from the home screen (?categorie=…) changes the department even when the tab is already open.
  useEffect(() => {
    if (typeof params.categorie === "string") setFilters((current) => ({ ...current, category: params.categorie as string }));
  }, [params.categorie]);

  const set = (key: keyof Filters) => (value: string) => setFilters((current) => ({ ...current, [key]: value }));

  // Only the departments that hold pieces, in shop order, with their count.
  const categoryOptions = useMemo<[string, string][]>(() => {
    const present = [...new Set(products.map((product) => product.category))].sort(
      (a, b) => shopOrder.indexOf(a) - shopOrder.indexOf(b),
    );
    return [
      ["", "Tout"],
      ...present.map((id) => {
        const name = categories.find((category) => category.id === id)?.name ?? categoryLabel[id] ?? id;
        return [id, `${name} (${products.filter((product) => product.category === id).length})`] as [string, string];
      }),
    ];
  }, [categories, products]);
  const colorsList = useMemo(() => unique(products.flatMap((product) => product.colors.map((item) => item.name))), [products]);
  const materials = useMemo(() => unique(products.flatMap((product) => product.materials)), [products]);
  const styles = useMemo(() => unique(products.map((product) => product.collection ?? "").filter(Boolean)), [products]);

  const list = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const found = products.filter((product) => matches(product, words, filters));
    if (sort === "prix-asc") return [...found].sort((a, b) => a.price - b.price);
    if (sort === "prix-desc") return [...found].sort((a, b) => b.price - a.price);
    if (sort === "nouveautes") return [...found].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return found;
  }, [filters, products, q, sort]);

  const active = Object.values(filters).filter(Boolean).length;

  return (
    <Screen>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 22, gap: 14 }}>
        <Text style={{ fontFamily: serif, fontSize: 46 }}>{filters.category ? categoryLabel[filters.category as CategoryId] ?? "Boutique" : "Boutique"}</Text>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Chaise velours, canapé bouclé, rotin…"
          placeholderTextColor="rgba(23,23,23,0.35)"
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={{ height: 48, borderRadius: 999, borderWidth: 1, borderColor: colors.sand, backgroundColor: colors.white, paddingHorizontal: 16, fontFamily: sans }}
        />
        <Chips label="Rayon" value={filters.category} onChange={set("category")} options={categoryOptions} />
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <Pressable
            onPress={() => setOpen(!open)}
            accessibilityRole="button"
            style={{ borderRadius: 999, borderWidth: 1, borderColor: colors.ink, paddingHorizontal: 14, paddingVertical: 9 }}
          >
            <Text style={{ fontFamily: sans }}>{open ? "Masquer les filtres" : `Filtres${active ? ` (${active})` : ""}`}</Text>
          </Pressable>
          {active || q ? (
            <Pressable onPress={() => { setFilters(noFilters); setQ(""); }}>
              <Text style={{ fontFamily: sans, color: colors.wood, textDecorationLine: "underline" }}>Tout effacer</Text>
            </Pressable>
          ) : null}
        </View>
        {open ? (
          <View style={{ gap: 14 }}>
            <Chips label="Trier" value={sort} onChange={setSort} options={sorts.map(([id, name]) => [id, name])} />
            <Chips label="Prix" value={filters.price} onChange={set("price")} options={prices.map(([id, name]) => [id, name])} />
            {styles.length ? (
              <Chips label="Style" value={filters.style} onChange={set("style")} options={[["", "Tous"], ...styles.map((id) => [id, collectionLabel[id] ?? id] as [string, string])]} />
            ) : null}
            <Chips label="Couleur" value={filters.color} onChange={set("color")} options={[["", "Toutes"], ...colorsList.map((item) => [item, item] as [string, string])]} />
            <Chips label="Matière" value={filters.material} onChange={set("material")} options={[["", "Toutes"], ...materials.map((item) => [item, item] as [string, string])]} />
            <Chips label="Disponibilité" value={filters.availability} onChange={set("availability")} options={[["", "Toutes"], ...Object.entries(availabilityLabel)]} />
          </View>
        ) : null}
        <Text style={{ fontFamily: sans, color: "rgba(23,23,23,0.55)" }}>{list.length} pièce{list.length > 1 ? "s" : ""}</Text>
      </View>
      <View style={{ paddingHorizontal: 22, paddingTop: 18, gap: 32 }}>
        {list.length === 0 ? (
          <Text style={{ fontFamily: serif, fontSize: 32 }}>Aucune pièce ne correspond.</Text>
        ) : (
          list.map((product) => <ProductCard key={product.id} product={product} />)
        )}
      </View>
    </Screen>
  );
}

function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, "fr"));
}

function Chips({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: sans, fontSize: 11, letterSpacing: 1.4, textTransform: "uppercase", color: "rgba(23,23,23,0.5)" }}>{label}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map(([id, name]) => {
          const active = value === id;
          return (
            <Pressable
              key={label + id}
              onPress={() => onChange(active && id ? "" : id)}
              accessibilityState={{ selected: active }}
              style={{
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 8,
                backgroundColor: active ? colors.ink : colors.white,
                borderWidth: 1,
                borderColor: active ? colors.ink : colors.sand,
              }}
            >
              <Text style={{ fontFamily: sans, fontSize: 13, color: active ? colors.ivory : colors.ink }}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function matches(product: Product, words: string[], filters: Filters) {
  if (words.length) {
    const haystack = fold(
      [
        product.name,
        product.description,
        categoryLabel[product.category] ?? "",
        collectionLabel[product.collection ?? ""] ?? "",
        ...product.materials,
        ...product.colors.map((item) => item.name),
        ...(product.specs ?? []).map((spec) => spec.value),
      ].join(" "),
    );
    // Every word must appear, in any order ("canape vert" finds "Canapé bouclé vert sauge").
    if (!words.every((word) => haystack.includes(word))) return false;
  }
  if (filters.category && product.category !== filters.category) return false;
  if (filters.style && product.collection !== filters.style) return false;
  if (filters.color && !product.colors.some((item) => item.name === filters.color)) return false;
  if (filters.material && !product.materials.includes(filters.material)) return false;
  if (filters.availability && product.availability !== (filters.availability as Availability)) return false;
  const [min, max] = filters.price.endsWith("+")
    ? [Number(filters.price.slice(0, -1)), Infinity]
    : filters.price
      ? filters.price.split("-").map(Number)
      : [0, Infinity];
  if (product.price < min || product.price >= max) return false;
  return true;
}
