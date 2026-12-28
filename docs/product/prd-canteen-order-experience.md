# PRD: Canteen order experience

## Problem

Students order food late at night and then lose track of it. The app does not say when food will arrive, stops showing the order while it is out for delivery, and gives no reason when an order is rejected. Vendors have no way to see how reliable their service is.

**Evidence so far:** review of the app's code and flows. **Not yet validated:** how often this happens and how much it matters to students. See the [interview guide](interview-guide.md).

## Users

- **Student in a hostel:** wants to know whether food is coming, and when.
- **Canteen vendor:** wants a manageable queue and fewer "where is my order?" calls (assumption to test).

## Goals

1. A student can always see where their order is.
2. A vendor makes a delivery promise, and we can tell if it was kept.
3. Every failed order has a reason we can learn from.

## Non-goals

- Payments
- Push notifications
- Live map tracking of the delivery person
- Showing ratings publicly to other students

## User stories and acceptance criteria

| As a... | I want to... | Done when |
|---|---|---|
| Student | follow my order | The timeline updates without refreshing, including while out for delivery |
| Student | know when food will arrive | An expected time shows once accepted, and says so if the order is late |
| Student | change my mind | I can cancel until the vendor accepts, and not after |
| Student | know why I was rejected | The reason stays in my active list for a day and in my history |
| Student | give feedback | I can rate a delivered order once |
| Vendor | set a realistic time | I choose a time when accepting |
| Vendor | not cook cancelled orders | Cancelled orders leave my queue live and cannot be accepted |
| Vendor | know how I am doing | My report shows service health for my shop only |

## Key decisions

| Decision | Alternative | Why |
|---|---|---|
| Vendor chooses the ETA | Calculate it automatically | There is no timing history to calculate from. This release starts collecting it. |
| Cancel only before acceptance | Allow until dispatch | Once cooking starts, the vendor carries the cost. |
| Fixed list of rejection reasons | Free text | Faster for a busy vendor, and countable. |
| Ratings visible to the vendor only | Public ratings | A few early ratings could unfairly hurt a small shop. |
| Rules enforced in Firestore | Checks in the app only | A changed app could otherwise skip steps or fake timings. |

## Risks

| Risk | Response |
|---|---|
| Vendors always pick 45 minutes to look on time | Watch time to deliver alongside the on-time rate |
| Vendors tap "delivered" early or late | Compare with ratings and ask students in interviews |
| Extra tap slows acceptance | Watch typical time to accept |

## Launch plan

1. Deploy the updated `firestore.rules` together with the app. Older app versions cannot update orders under the new rules, so vendors must upgrade at the same time.
2. Pilot with one shop for two weeks and collect a baseline.
3. Interview students and the vendor, then decide whether to expand.
