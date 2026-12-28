import { auth, db } from "@/firebaseConfig";
import type { User } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

/** Accounts have been issued with both spellings of the claim. */
export async function isVendorUser(user: User): Promise<boolean> {
  const { claims } = await user.getIdTokenResult();
  return claims.vendor === true || claims.Vendor === true;
}

/** The shop a vendor runs. Shops without a vendorId are keyed by the vendor's uid. */
export async function getVendorShopId(uid: string): Promise<string> {
  const snapshot = await getDocs(
    query(collection(db, "shops"), where("vendorId", "==", uid))
  );
  return snapshot.empty ? uid : snapshot.docs[0].id;
}

export function useVendorShopId() {
  const uid = auth.currentUser?.uid;
  const [shopId, setShopId] = useState<string | null>(null);
  const [failed, setFailed] = useState(!uid);

  useEffect(() => {
    if (!uid) return;
    getVendorShopId(uid)
      .then(setShopId)
      .catch((error) => {
        console.error("Error finding vendor shop:", error);
        setFailed(true);
      });
  }, [uid]);

  return { shopId, failed };
}
