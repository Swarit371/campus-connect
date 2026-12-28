import { db } from "@/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDocFromServer } from "firebase/firestore";
import { DeliveryDetails, isOnSale } from "./orders";

// Kept per user so a shared phone does not reveal someone else's details.
const storageKey = (userId: string) => `@canteen_delivery_${userId}`;

export async function loadDeliveryDetails(
  userId: string
): Promise<DeliveryDetails | null> {
  try {
    const saved = await AsyncStorage.getItem(storageKey(userId));
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Error loading delivery details:", error);
    return null;
  }
}

export async function saveDeliveryDetails(
  userId: string,
  details: DeliveryDetails
): Promise<void> {
  try {
    await AsyncStorage.setItem(storageKey(userId), JSON.stringify(details));
  } catch (error) {
    console.error("Error saving delivery details:", error);
  }
}

/** Names of cart items the shop has since removed or marked out of stock. */
export async function findUnavailableItems(
  items: { id: string; name: string; shopId: string }[]
): Promise<string[]> {
  const menuItems = await Promise.all(
    items.map((item) =>
      getDocFromServer(doc(db, "shops", item.shopId, "menu", item.id))
    )
  );
  return items
    .filter((_, i) => !menuItems[i].exists() || !isOnSale(menuItems[i].data()!))
    .map((item) => item.name);
}
