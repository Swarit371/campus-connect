# Metrics

## North star

**On-time delivery rate:** delivered orders that arrived within the time the vendor promised, divided by all delivered orders that had a promise.

It reflects what a student cares about, and a vendor can act on it.

## Supporting metrics

| Metric | Definition | Why it matters |
|---|---|---|
| Typical time to deliver | Median minutes from placed to delivered | Catches on-time rates achieved with padded estimates |
| Typical time to accept | Median minutes from placed to accepted | Shows how long students wait without an answer |
| Student rating | Average of 1 to 5 stars, shown with the count | Checks that on time also means satisfied |

## Guardrail

**Acceptance rate:** accepted orders divided by accepted plus rejected. A vendor could raise the on-time rate by rejecting difficult orders, and this would show it. An order rejected after being accepted counts as rejected. Student cancellations are excluded.

## Targets

There is no baseline yet, so targets are not set. The two-week pilot provides the baseline.

## How it is measured

Each step saves a server timestamp on the order, and the vendor report calculates metrics from those. Orders missing the data for a metric, such as those from before this release, are left out of that metric. Calculations are in `src/canteen/orders.ts` and covered by `npm test`.
