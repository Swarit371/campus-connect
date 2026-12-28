import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canCancel,
  canRate,
  computeServiceHealth,
  isOnSale,
  isTrackable,
  parseDeliveryDetails,
  promisedAt,
} from "../src/canteen/orders.ts";

const MIN = 60_000;
const HOUR = 60 * MIN;
const at = (ms) => ({ toMillis: () => ms });

const delivered = (acceptMin, eta, deliverMin, extra = {}) => ({
  status: "delivered",
  timestamp: at(0),
  acceptedAt: at(acceptMin * MIN),
  etaMinutes: eta,
  deliveredAt: at(deliverMin * MIN),
  ...extra,
});

test("only pending orders can be cancelled", () => {
  assert.equal(canCancel({ status: "pending" }), true);
  for (const status of ["preparing", "delivering", "delivered", "rejected"]) {
    assert.equal(canCancel({ status }), false, status);
  }
});

test("only delivered, unrated orders can be rated", () => {
  assert.equal(canRate({ status: "delivered" }), true);
  assert.equal(canRate({ status: "delivered", rating: 4 }), false);
  assert.equal(canRate({ status: "delivering" }), false);
});

test("an order stays visible to the student while out for delivery", () => {
  assert.equal(isTrackable({ status: "delivering" }, 0), true);
});

test("finished orders stay visible for a day, then drop off", () => {
  const rejected = { status: "rejected", rejectedAt: at(0) };
  assert.equal(isTrackable(rejected, 23 * HOUR), true);
  assert.equal(isTrackable(rejected, 25 * HOUR), false);

  const done = { status: "delivered", deliveredAt: at(0) };
  assert.equal(isTrackable(done, HOUR), true);
  assert.equal(isTrackable({ ...done, rating: 5 }, HOUR), false);
  assert.equal(isTrackable({ status: "cancelled" }, 0), false);
});

test("no delivery promise is invented when the ETA or acceptance is missing", () => {
  assert.equal(promisedAt({ status: "preparing", etaMinutes: 20 }), null);
  assert.equal(promisedAt({ status: "preparing", acceptedAt: at(0) }), null);
  assert.equal(
    promisedAt({ status: "preparing", acceptedAt: at(0), etaMinutes: 20 }),
    20 * MIN
  );
});

test("service health with no orders reports null, not zero", () => {
  const h = computeServiceHealth([]);
  assert.equal(h.acceptanceRate, null);
  assert.equal(h.onTimeRate, null);
  assert.equal(h.medianMinutesToDeliver, null);
  assert.equal(h.averageRating, null);
});

test("service health across a mix of orders", () => {
  const h = computeServiceHealth([
    delivered(2, 20, 22, { rating: 5 }), // exactly on time
    delivered(4, 20, 30, { rating: 2 }), // late
    { status: "delivered", timestamp: at(0), deliveredAt: at(60 * MIN) }, // legacy, no promise
    { status: "rejected", rejectionReason: "too_busy" },
    { status: "rejected" }, // legacy, no reason
    { status: "rejected", rejectionReason: "too_busy" },
    { status: "pending", timestamp: at(0) },
    { status: "cancelled", timestamp: at(0) },
  ]);
  assert.equal(h.acceptanceRate, 0.5);
  assert.equal(h.onTimeRate, 0.5);
  assert.equal(h.onTimeSample, 2);
  assert.equal(h.medianMinutesToAccept, 3);
  assert.equal(h.medianMinutesToDeliver, 30);
  assert.equal(h.averageRating, 3.5);
  assert.equal(h.ratingCount, 2);
  assert.deepEqual(h.rejectionReasons, [
    { label: "Too many orders right now", count: 2 },
    { label: "No reason recorded", count: 1 },
  ]);
});

test("delivery details are trimmed and the phone number normalised", () => {
  const input = { userName: " Asha ", Hostel: " BH1 204 ", PhoneNo: "" };
  for (const PhoneNo of ["98765 43210", "+91 9876543210", "09876543210"]) {
    assert.deepEqual(parseDeliveryDetails({ ...input, PhoneNo }), {
      details: { userName: "Asha", Hostel: "BH1 204", PhoneNo: "9876543210" },
    });
  }
  // A real number that happens to start with 91 keeps all ten digits.
  const own = parseDeliveryDetails({ ...input, PhoneNo: "9198765432" });
  assert.equal(own.details.PhoneNo, "9198765432");
});

test("missing or invalid delivery details are refused", () => {
  const ok = { userName: "Asha", Hostel: "BH1", PhoneNo: "9876543210" };
  for (const bad of [{ userName: " " }, { Hostel: "" }, { PhoneNo: "12345" }]) {
    assert.ok("problem" in parseDeliveryDetails({ ...ok, ...bad }));
  }
});

test("items are on sale unless marked otherwise", () => {
  assert.equal(isOnSale({}), true);
  assert.equal(isOnSale({ inStock: false }), false);
  assert.equal(isOnSale({ available: false, inStock: true }), false);
});
