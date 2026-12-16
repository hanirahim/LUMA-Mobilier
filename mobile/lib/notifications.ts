import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/**
 * Notifications.
 * - Local ones (price drop, back in stock) work as soon as the person allows them.
 * - Push ones (order status sent by the atelier) need the EAS project id in app.json
 *   (expo.extra.eas.projectId, written by `eas init`) and a development or store build.
 */
const supported = Platform.OS !== "web";

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function allowed() {
  if (!supported) return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "LUMA",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** The Expo push token of this phone, or undefined when push is not set up yet. */
export async function pushToken(): Promise<string | undefined> {
  try {
    const projectId =
      (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ??
      Constants.easConfig?.projectId;
    if (!projectId || !Device.isDevice || !(await allowed())) return undefined;
    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return token.data;
  } catch {
    // Expo Go on Android, no network, no credentials yet…: the order is placed anyway.
    return undefined;
  }
}

/** Shows a notification on this phone right away (favourite alerts). */
export async function notifyNow(title: string, body: string, data?: Record<string, string>) {
  try {
    if (!(await allowed())) return;
    await Notifications.scheduleNotificationAsync({ content: { title, body, data }, trigger: null });
  } catch {
    // Notifications are a bonus: the alert is also listed in the Favoris tab.
  }
}

/** Opens the right screen when the person taps a notification. */
export function onNotificationTap(open: (data: Record<string, unknown>) => void) {
  if (!supported) return () => undefined;
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    open(response.notification.request.content.data ?? {});
  });
  return () => subscription.remove();
}
