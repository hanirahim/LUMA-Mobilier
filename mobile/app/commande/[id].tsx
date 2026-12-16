import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, colors, sans, sansLight, serif } from "@/components/ui";
import { euro, formatDateTime, orderStatusLabel, orderSteps } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function OrderTracking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orders, features, refreshOrders, payOrder } = useStore();
  const order = orders.find((item) => item.id === id);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  async function refresh() {
    setRefreshing(true);
    await refreshOrders().finally(() => setRefreshing(false));
  }

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.ivory, padding: 22, paddingTop: insets.top + 24, gap: 12 }}>
        <Text style={{ fontFamily: serif, fontSize: 34 }}>Cette commande n'est pas sur ce téléphone.</Text>
        <Button label="Mes commandes" href="/espace/commandes" />
      </View>
    );
  }

  const reached = (status: string) => order.statusHistory?.find((step) => step.status === status)?.at;
  const currentIndex = orderSteps.findIndex((step) => step.status === order.status);
  const cancelled = order.status === "annulee";
  const paid = order.payment?.status === "payee";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.ivory }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: insets.bottom + 32, gap: 14 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <Pressable onPress={() => router.back()}>
        <Text style={{ fontFamily: sans }}>Retour</Text>
      </Pressable>
      <Text style={{ fontFamily: sans, fontSize: 11, letterSpacing: 1.6, textTransform: "uppercase", color: colors.wood }}>Commande {order.id}</Text>
      <Text style={{ fontFamily: serif, fontSize: 42 }}>{cancelled ? "Commande annulée" : orderStatusLabel[order.status]}</Text>
      <Text style={{ fontFamily: sansLight, color: "rgba(23,23,23,0.7)" }}>
        Passée le {formatDateTime(order.createdAt)} · {euro(order.total)}
        {paid ? " · payée" : ""}
      </Text>

      {!cancelled ? (
        <View style={{ marginTop: 8 }}>
          {orderSteps.map((step, index) => {
            const done = index <= currentIndex;
            const at = reached(step.status);
            return (
              <View key={step.status} style={{ flexDirection: "row", gap: 14 }}>
                <View style={{ alignItems: "center", width: 18 }}>
                  <View
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      marginTop: 4,
                      backgroundColor: done ? colors.ink : colors.ivory,
                      borderWidth: 1.5,
                      borderColor: done ? colors.ink : colors.sand,
                    }}
                  />
                  {index < orderSteps.length - 1 ? (
                    <View style={{ flex: 1, width: 1.5, backgroundColor: index < currentIndex ? colors.ink : colors.sand }} />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 22 }}>
                  <Text style={{ fontFamily: serif, fontSize: 24, color: done ? colors.ink : "rgba(23,23,23,0.4)" }}>{step.label}</Text>
                  {done ? <Text style={{ fontFamily: sansLight, color: "rgba(23,23,23,0.7)" }}>{step.detail}</Text> : null}
                  {at ? <Text style={{ fontFamily: sans, fontSize: 12, color: colors.wood, marginTop: 2 }}>{formatDateTime(at)}</Text> : null}
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {order.tracking ? (
        <View style={{ backgroundColor: "rgba(231,222,209,0.45)", borderRadius: 18, padding: 14 }}>
          <Text style={{ fontFamily: sans, color: "rgba(23,23,23,0.6)" }}>Numéro de suivi du transporteur</Text>
          <Text selectable style={{ fontFamily: serif, fontSize: 24 }}>{order.tracking}</Text>
        </View>
      ) : null}

      {features.onlinePayment && !paid && !cancelled ? (
        <Button
          label="Payer en ligne"
          onPress={async () => {
            setError("");
            try {
              await WebBrowser.openBrowserAsync(await payOrder(order));
              await refreshOrders();
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "Le paiement n'a pas pu s'ouvrir.");
            }
          }}
        />
      ) : null}
      {error ? <Text style={{ color: colors.wood, fontFamily: sans }}>{error}</Text> : null}

      <Text style={{ fontFamily: serif, fontSize: 28, marginTop: 8 }}>Vos pièces</Text>
      {order.items.map((item, index) => (
        <View key={`${item.productId}-${index}`} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Image source={{ uri: item.image }} style={{ width: 64, height: 64, borderRadius: 10, backgroundColor: colors.sand }} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: serif, fontSize: 20 }}>{item.name}</Text>
            <Text style={{ fontFamily: sans, color: "rgba(23,23,23,0.6)" }}>
              {item.color ? `${item.color} · ` : ""}× {item.quantity} · {euro(item.unitPrice * item.quantity)}
            </Text>
          </View>
        </View>
      ))}
      <Text style={{ fontFamily: sans, color: "rgba(23,23,23,0.6)" }}>
        Livraison à {order.delivery.line1}, {order.delivery.postalCode} {order.delivery.city}
      </Text>
    </ScrollView>
  );
}
