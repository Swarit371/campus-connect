import { db } from "@/firebaseConfig";
import {
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import type { RejectionReason } from "./orders";

// Each step records when it happened; service metrics are derived from these
// timestamps. firestore.rules rejects any step taken out of order, so a vendor
// cannot accept an order the student has just cancelled.

const update = (orderId: string, data: Record<string, unknown>) =>
  updateDoc(doc(db, "orders", orderId), data);

export const acceptOrder = (orderId: string, etaMinutes: number) =>
  update(orderId, {
    status: "preparing",
    acceptedAt: serverTimestamp(),
    etaMinutes,
  });

export const dispatchOrder = (orderId: string) =>
  update(orderId, { status: "delivering", dispatchedAt: serverTimestamp() });

export const deliverOrder = (orderId: string) =>
  update(orderId, { status: "delivered", deliveredAt: serverTimestamp() });

export const cancelOrder = (orderId: string) =>
  update(orderId, { status: "cancelled", cancelledAt: serverTimestamp() });

export const rateOrder = (orderId: string, rating: number, comment: string) =>
  update(orderId, {
    rating,
    ratingComment: comment.trim(),
    ratedAt: serverTimestamp(),
  });

/** Rejecting as out of stock also takes the order's items off the menu. */
export async function rejectOrder(
  order: { id: string; items: { id?: string }[] },
  shopId: string,
  reason: RejectionReason
): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, "orders", order.id), {
    status: "rejected",
    rejectedAt: serverTimestamp(),
    rejectionReason: reason,
  });
  if (reason === "out_of_stock") {
    order.items.forEach((item) => {
      if (item.id) {
        batch.update(doc(db, "shops", shopId, "menu", item.id), {
          inStock: false,
        });
      }
    });
  }
  await batch.commit();
}
