import { Linking, Platform } from "react-native";
import type { Product } from "@/lib/types";

/**
 * "Voir chez moi": shows the piece in the room with the phone's camera.
 * No extra library: Android opens Google Scene Viewer with the .glb model,
 * iPhone opens AR Quick Look (Safari) with the .usdz model.
 * The atelier adds both files to a piece (Product.model3d); without them the button stays hidden.
 */
export function arAvailable(product: Product) {
  if (Platform.OS === "android") return Boolean(product.model3d?.glb);
  if (Platform.OS === "ios") return Boolean(product.model3d?.usdz);
  return false;
}

export async function openAr(product: Product) {
  if (Platform.OS === "android" && product.model3d?.glb) {
    const file = encodeURIComponent(product.model3d.glb);
    const title = encodeURIComponent(product.name);
    const fallback = encodeURIComponent(`https://arvr.google.com/scene-viewer/1.0?file=${file}`);
    await Linking.openURL(
      `intent://arvr.google.com/scene-viewer/1.0?file=${file}&mode=ar_preferred&title=${title}&resizable=false` +
        `#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=${fallback};end;`,
    );
    return;
  }
  if (Platform.OS === "ios" && product.model3d?.usdz) {
    await Linking.openURL(product.model3d.usdz);
  }
}
