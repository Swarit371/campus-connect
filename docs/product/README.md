# Canteen order experience: product case study

Campus Connect let students place late-night canteen orders, but gave them little help once the order was placed. This work fixes that part of the journey and makes the service measurable.

| Document | What it answers |
|---|---|
| [PRD](prd-canteen-order-experience.md) | What problem are we solving, for whom, and what is in scope? |
| [Prioritisation](prioritisation.md) | Why this before other ideas? |
| [Metrics](metrics.md) | How will we know it worked? |
| [Roadmap](roadmap.md) | What comes next, and why not now? |
| [Interview guide](interview-guide.md) | What do we still need to learn from users? |

## Status

Built on `feature/canteen-order-experience`. Not yet launched or tested with users, so there are no results to report. The problems below come from a review of the app's code and flows; user interviews are the next step, before any pilot.

## What changed

| Before | After |
|---|---|
| An order left the student's active list, and never reached their history, while it was out for delivery | Live timeline from placed to delivered |
| No delivery estimate | Vendor commits to 10, 20, 30 or 45 minutes when accepting |
| Rejected orders gave no reason | Vendor picks a reason and the student sees it |
| Students could not cancel | Cancel until the vendor accepts |
| No feedback after delivery | 1 to 5 stars with an optional comment, shown to the vendor on the order |
| Vendor report and inventory used one hardcoded shop | Each vendor sees their own shop |
| Items marked out of stock could still be ordered | They show as unavailable, and checkout stops if a cart item has since run out |
| Orders reached the vendor without a name, hostel or phone number | Checkout asks for all three and remembers them for next time |
| No view of service quality | On-time rate, acceptance rate, typical times, rating and rejection reasons |
