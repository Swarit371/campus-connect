// Canteen order lifecycle and service metrics.
// Pure functions only (no React or Firebase) so they can be unit tested.
// The values here must stay in sync with the /orders rules in firestore.rules.

export const ETA_OPTIONS = [10, 20, 30, 45] as const;

export const REJECTION_REASONS = {
  out_of_stock: "Item out of stock",
  closed: "Shop is closing",
  too_busy: "Too many orders right now",
  other: "Shop could not take this order",
} as const;

export type RejectionReason = keyof typeof REJECTION_REASONS;

/** Firestore Timestamp, reduced to the one method we rely on. */
export interface TimestampLike {
  toMillis(): number;
}

export interface OrderLifecycle {
  status: string;
  timestamp?: TimestampLike | null;
  acceptedAt?: TimestampLike | null;
  etaMinutes?: number;
  dispatchedAt?: TimestampLike | null;
  deliveredAt?: TimestampLike | null;
  rejectedAt?: TimestampLike | null;
  rejectionReason?: string;
  cancelledAt?: TimestampLike | null;
  rating?: number;
  ratingComment?: string;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const ACTIVE = ["pending", "preparing", "delivering"];

const millis = (t?: TimestampLike | null): number | null =>
  t ? t.toMillis() : null;

export const canCancel = (o: OrderLifecycle) => o.status === "pending";

export const canRate = (o: OrderLifecycle) =>
  o.status === "delivered" && o.rating === undefined;

/**
 * Whether an order belongs in the student's live list: anything in progress,
 * plus the last day's rejections (so the reason is seen) and unrated deliveries.
 */
export function isTrackable(o: OrderLifecycle, now: number): boolean {
  if (ACTIVE.includes(o.status)) return true;
  const isRecent = (t?: TimestampLike | null) => {
    const at = millis(t);
    return at !== null && now - at < DAY;
  };
  if (o.status === "rejected") return isRecent(o.rejectedAt);
  return canRate(o) && isRecent(o.deliveredAt);
}

export function rejectionLabel(reason?: string): string {
  return (
    REJECTION_REASONS[reason as RejectionReason] ?? REJECTION_REASONS.other
  );
}

/** When the vendor promised delivery, or null if no promise was recorded. */
export function promisedAt(o: OrderLifecycle): number | null {
  const accepted = millis(o.acceptedAt);
  return accepted === null || !o.etaMinutes
    ? null
    : accepted + o.etaMinutes * MINUTE;
}

export interface ServiceHealth {
  /** Accepted / (accepted + rejected). A rejection after accepting counts as rejected. */
  acceptanceRate: number | null;
  medianMinutesToAccept: number | null;
  /** Order placed to delivered: the wait the student experiences. */
  medianMinutesToDeliver: number | null;
  /** North star: delivered within the promised time / delivered with a promise. */
  onTimeRate: number | null;
  onTimeSample: number;
  averageRating: number | null;
  ratingCount: number;
  rejectionReasons: { label: string; count: number }[];
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const ratio = (part: number, whole: number) => (whole ? part / whole : null);

/** Orders missing the data a metric needs are left out of that metric, not guessed. */
export function computeServiceHealth(orders: OrderLifecycle[]): ServiceHealth {
  const minutesBetween = (
    from: "timestamp" | "acceptedAt",
    to: "acceptedAt" | "deliveredAt"
  ) =>
    orders.flatMap((o) => {
      const start = millis(o[from]);
      const end = millis(o[to]);
      return start === null || end === null ? [] : [(end - start) / MINUTE];
    });

  const rejected = orders.filter((o) => o.status === "rejected");
  const accepted = orders.filter((o) =>
    ["preparing", "delivering", "delivered", "completed"].includes(o.status)
  );

  const promised = orders.flatMap((o) => {
    const due = promisedAt(o);
    const delivered = millis(o.deliveredAt);
    return due === null || delivered === null ? [] : [delivered <= due];
  });

  const ratings = orders.flatMap((o) =>
    o.rating === undefined ? [] : [o.rating]
  );

  const reasons = new Map<string, number>();
  for (const o of rejected) {
    const label = o.rejectionReason
      ? rejectionLabel(o.rejectionReason)
      : "No reason recorded";
    reasons.set(label, (reasons.get(label) ?? 0) + 1);
  }

  return {
    acceptanceRate: ratio(accepted.length, accepted.length + rejected.length),
    medianMinutesToAccept: median(minutesBetween("timestamp", "acceptedAt")),
    medianMinutesToDeliver: median(minutesBetween("timestamp", "deliveredAt")),
    onTimeRate: ratio(promised.filter(Boolean).length, promised.length),
    onTimeSample: promised.length,
    averageRating: ratio(
      ratings.reduce((sum, r) => sum + r, 0),
      ratings.length
    ),
    ratingCount: ratings.length,
    rejectionReasons: [...reasons]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
  };
}

/** Where to deliver. Field names match what the vendor's order screen reads. */
export interface DeliveryDetails {
  userName: string;
  Hostel: string;
  PhoneNo: string;
}

export const DELIVERY_FIELD_MAX = 60;

/** Trimmed details with a 10-digit phone number, or the problem to show the student. */
export function parseDeliveryDetails(
  input: DeliveryDetails
): { details: DeliveryDetails } | { problem: string } {
  const details = {
    userName: input.userName.trim(),
    Hostel: input.Hostel.trim(),
    PhoneNo: input.PhoneNo.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""),
  };
  if (!details.userName) return { problem: "Please enter your name" };
  if (!details.Hostel) return { problem: "Please enter your hostel and room" };
  if (details.PhoneNo.length !== 10) {
    return { problem: "Please enter a 10-digit phone number" };
  }
  return { details };
}

/** Vendors set inStock; some older menu items use available instead. */
export const isOnSale = (item: { available?: boolean; inStock?: boolean }) =>
  item.available !== false && item.inStock !== false;
