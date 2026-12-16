import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, colors, Field, sans, sansLight, Screen, serif } from "@/components/ui";
import { useStore } from "@/lib/store";

const MAX_PHOTOS = 3;

/** Resizes a photo to 1280 px and compresses it, so it stays well under the 1.5 MB limit. */
async function compress(uri: string) {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: 1280 });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ compress: 0.7, format: SaveFormat.JPEG, base64: true });
  return { uri: saved.uri, data: `data:image/jpeg;base64,${saved.base64}` };
}

export default function ReviewScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { products, profile, features, sendReview } = useStore();
  const product = products.find((item) => item.slug === slug);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [author, setAuthor] = useState(profile.firstName);
  const [city, setCity] = useState("");
  const [email, setEmail] = useState(profile.email);
  const [photos, setPhotos] = useState<{ uri: string; data: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (!product) {
    return (
      <Screen>
        <View style={{ padding: 22, paddingTop: insets.top + 24, gap: 12 }}>
          <Text style={{ fontFamily: serif, fontSize: 34 }}>Cette pièce n'est plus au catalogue.</Text>
          <Button label="Retour" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  async function addPhotos(fromCamera: boolean) {
    setError("");
    try {
      const permission = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError(fromCamera ? "L'accès à l'appareil photo est refusé." : "L'accès aux photos est refusé.");
        return;
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 1,
        allowsMultipleSelection: !fromCamera,
        selectionLimit: MAX_PHOTOS - photos.length,
      };
      const result = fromCamera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      setBusy(true);
      const ready = await Promise.all(result.assets.slice(0, MAX_PHOTOS - photos.length).map((asset) => compress(asset.uri)));
      setPhotos((current) => [...current, ...ready].slice(0, MAX_PHOTOS));
    } catch {
      setError("La photo n'a pas pu être ajoutée.");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await sendReview({ productId: product!.id, author, city, email, rating, text, photos: photos.map((photo) => photo.data) });
      setSent(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "L'avis n'a pas pu être envoyé.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <Screen>
        <View style={{ padding: 22, paddingTop: insets.top + 24, gap: 12 }}>
          <Text style={{ fontFamily: serif, fontSize: 42 }}>Merci {author}.</Text>
          <Text style={{ fontFamily: sansLight, fontSize: 16, lineHeight: 24 }}>
            Votre avis sera publié après une relecture de l'atelier, en général sous 48 heures.
          </Text>
          <Button label="Revenir à la pièce" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 22, gap: 12 }}>
        <Pressable onPress={() => router.back()}>
          <Text style={{ fontFamily: sans }}>Retour</Text>
        </Pressable>
        <Text style={{ fontFamily: sans, fontSize: 11, letterSpacing: 1.6, textTransform: "uppercase", color: colors.wood }}>{product.name}</Text>
        <Text style={{ fontFamily: serif, fontSize: 42 }}>Votre avis</Text>
        <View style={{ flexDirection: "row", gap: 6 }} accessibilityRole="adjustable" accessibilityLabel={`Note : ${rating} sur 5`}>
          {[1, 2, 3, 4, 5].map((value) => (
            <Pressable key={value} onPress={() => setRating(value)} hitSlop={6} accessibilityLabel={`${value} sur 5`}>
              <Text style={{ fontSize: 32, color: value <= rating ? colors.gold : colors.sand }}>★</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Votre avis" value={text} onChangeText={setText} multiline placeholder="Confort, finitions, livraison…" />
        <Field label="Prénom" value={author} onChangeText={setAuthor} />
        <Field label="Ville (facultatif)" value={city} onChangeText={setCity} />
        <Field
          label="E-mail de commande (facultatif, pour le badge « avis vérifié »)"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        {features.reviewPhotos ? (
          <View style={{ gap: 10 }}>
            <Text style={{ fontFamily: sans, color: "rgba(23,23,23,0.6)" }}>Photos chez vous ({photos.length}/{MAX_PHOTOS})</Text>
            {photos.length ? (
              <View style={{ flexDirection: "row", gap: 8 }}>
                {photos.map((photo, index) => (
                  <Pressable key={photo.uri} onPress={() => setPhotos((current) => current.filter((_, i) => i !== index))} accessibilityLabel="Retirer la photo">
                    <Image source={{ uri: photo.uri }} style={{ width: 84, height: 84, borderRadius: 12, backgroundColor: colors.sand }} contentFit="cover" />
                    <Text style={{ position: "absolute", top: 4, right: 8, color: colors.white, fontSize: 18 }}>×</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {photos.length < MAX_PHOTOS ? (
              <View style={{ flexDirection: "row", gap: 16 }}>
                <Pressable onPress={() => addPhotos(true)}>
                  <Text style={{ fontFamily: sans, textDecorationLine: "underline" }}>Prendre une photo</Text>
                </Pressable>
                <Pressable onPress={() => addPhotos(false)}>
                  <Text style={{ fontFamily: sans, textDecorationLine: "underline" }}>Choisir dans mes photos</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : null}
        {error ? <Text style={{ color: colors.wood, fontFamily: sans }}>{error}</Text> : null}
        <Button label={busy ? "Un instant…" : "Envoyer mon avis"} onPress={submit} />
      </View>
    </Screen>
  );
}
