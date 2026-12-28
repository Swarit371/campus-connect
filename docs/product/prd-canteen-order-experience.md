# PRD: Canteen order experience

## Problem

Before this release, students ordered food late at night and then lost track of it. The app did not say when food would arrive, stopped showing the order while it was out for delivery, and gave no reason when an order was rejected. Vendors received orders without a name, hostel or phone number, and had no way to see how reliable their service was.

**Evidence so far:** review of the app's code and flows. **Not yet validated:** how often this happens and how much it matters to students. See the [interview guide](interview-guide.md).

## Users

- **Student in a hostel:** wants to know whether food is coming, and when.
- **Canteen vendor:** wants a manageable queue and fewer "where is my order?" calls (assumption to test).

## Goals

1. A student can always see where their order is.
2. A vendor makes a delivery promise, and we can tell if it was kept.
3. Every rejected order has a reason we can learn from.
4. A vendor always knows who to deliver to, and where.

## Non-goals

- Payments
- Push notifications
- Live map tracking of the delivery person
- Showing ratings publicly to other students

## User stories and acceptance criteria

| As a... | I want to... | Done when |
|---|---|---|
| Student | say where to deliver | Checkout needs my name, hostel and phone number, and remembers them |
| Student | not order food that has run out | Checkout stops and names the items that are no longer available |
| Student | follow my order | The timeline updates without refreshing, including while out for delivery |
| Student | know when food will arrive | An expected time shows once accepted, and says so if the order is late |
| Student | change my mind | I can cancel until the vendor accepts, and not after |
| Student | know why I was rejected | The reason stays in my active list for a day and in my history |
| Student | give feedback | I can rate a delivered order once |
| Vendor | set a realistic time | I choose a time when accepting |
| Vendor | not cook cancelled orders | Cancelled orders leave my queue live and cannot be accepted |
| Vendor | deliver to the right person | Each order shows a name, hostel and a call button |
| Vendor | read feedback | The rating and comment show on the order |
| Vendor | know how I am doing | My report shows service health for my shop only |

## Key decisions

| Decision | Alternative | Why |
|---|---|---|
| Vendor chooses the ETA | Calculate it automatically | There is no timing history to calculate from. This release starts collecting it. |
| Cancel only before acceptance | Allow until dispatch | Once cooking starts, the vendor carries the cost. |
| Fixed list of rejection reasons | Free text | Faster for a busy vendor, and countable. |
| Ratings visible to the vendor only | Public ratings | A few early ratings could unfairly hurt a small shop. |
| Rules enforced in Firestore | Checks in the app only | A changed app could otherwise skip steps or fake timings. |

## Found while reviewing this PRD

The first draft measured on-time delivery but missed that orders never told the vendor where to go. Delivery details were added to the scope because the main metric means little without them.

## Risks

| Risk | Response |
|---|---|
| Vendors always pick 45 minutes to look on time | Watch time to deliver alongside the on-time rate |
| Vendors tap "delivered" early or late | Compare with ratings and ask students in interviews |
| Extra tap slows acceptance | Watch typical time to accept |
| Three more fields put students off ordering | Details are remembered after the first order. Ask about it in interviews. |
| Phone numbers are personal data | Only the student, that shop's vendor and admins can read an order. Decide how long to keep them before launch. |

## Launch plan

1. Interview students and vendors, and adjust the scope if the problem is not what we assumed.
2. Deploy the updated `firestore.rules` together with the app. Older app versions cannot place or update orders under the new rules, so students and vendors must upgrade at the same time.
3. Pilot with one shop for two weeks and collect a baseline.
4. Review the metrics and feedback, then decide whether to expand.
