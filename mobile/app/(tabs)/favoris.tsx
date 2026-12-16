import { Link, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, colors, ProductCard, sans, sansLight, Screen, serif } from "@/components/ui";
import { euro, formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function Favoris() {
  const insets = useSafeAreaInsets();
  const { products, favorites, alerts, markAlertsSeen } = useStore();
  const loved = products.filter((product) => favorites.includes(product.id));

  // Leaving the tab marks the alerts as read, so the badge disappears.
  useFocusEffect(useCallback(() => () => markAlertsSeen(), [markAlertsSeen]));

  return (
    <Screen>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 22, gap: 20 }}>
        <Text style={{ fontFamily: serif, fontSize: 46 }}>Favoris</Text>
        <Text style={{ fontFamily: sansLight, color: "rgba(23,23,23,0.7)", marginTop: -10 }}>
          Nous vous prévenons si le prix d'un favori baisse ou s'il revient en stock.
        </Text>
        {alerts.length ? (
          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: sans, fontSize: 11, letterSpacing: 1.4, textTransform: "uppercase", color: "rgba(23,23,23,0.5)" }}>Alertes</Text>
            {alerts.slice(0, 6).map((alert) => {
              const product = products.find((item) => item.id === alert.productId);
              const body = (
                <View
                  style={{
                    borderRadius: 16,
                    padding: 14,
                    backgroundColor: alert.seen ? colors.white : "rgba(197,164,109,0.18)",
                    borderWidth: 1,
                    borderColor: alert.seen ? colors.sand : colors.gold,
                  }}
                >
                  <Text style={{ fontFamily: serif, fontSize: 20 }}>{alert.kind === "prix" ? "Baisse de prix" : "De retour en stock"}</Text>
                  <Text style={{ fontFamily: sans }}>{alert.text}</Text>
                  <Text style={{ fontFamily: sans, fontSize: 12, color: colors.wood, marginTop: 2 }}>{formatDateTime(alert.createdAt)}</Text>
                </View>
              );
              return product ? (
                <Link key={alert.id} href={`/produit/${product.slug}`} asChild>
                  <Pressable>{body}</Pressable>
                </Link>
              ) : (
                <View key={alert.id}>{body}</View>
              );
            })}
          </View>
        ) : null}
        {loved.length === 0 ? (
          <View style={{ gap: 16 }}>
            <Text style={{ fontFamily: serif, fontSize: 30 }}>Vos favoris sont encore vides.</Text>
            <Text style={{ fontFamily: sansLight, color: "rgba(23,23,23,0.7)" }}>Touchez ♡ sur une pièce pour la garder ici.</Text>
            <Button label="Voir le catalogue" href="/catalogue" />
          </View>
        ) : (
          <>
            <Text style={{ fontFamily: sans, color: "rgba(23,23,23,0.55)" }}>
              {loved.length} pièce{loved.length > 1 ? "s" : ""} · {euro(loved.reduce((sum, product) => sum + product.price, 0))} au total
            </Text>
            {loved.map((product) => <ProductCard key={product.id} product={product} />)}
          </>
        )}
      </View>
    </Screen>
  );
}
