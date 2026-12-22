# Payments (`src/features/payments`)

Stripe Checkout in test mode: paying for a held booking, confirming it, paying later, cancelling with an automatic refund, and the Stripe webhook.

## How it works

1. **Checkout.** After `create_booking` succeeds, the booking action calls `createCheckoutSession`. It reads the booking with the admin client and creates a hosted Checkout Session: one line item in USD with the price from the database, card only, fixed currency (Adaptive Pricing off), the customer's email when known, `metadata.booking_id`, and `expires_at` 30 minutes ahead. The idempotency key `checkout-<booking id>-<attempt>` makes a repeated request for the same attempt return the same session (the submit button is also disabled while the request runs). The session id is saved on the booking and the customer is redirected to Stripe. Success and cancel URLs are built from the request `Origin` header (fallback: `x-forwarded-host`/`host`), see `origin.ts`.
2. **Hold vs session.** The database hold is 35 minutes and the session lives 30, so the session closes before the slot can be given to someone else.
3. **Confirmation (`fulfillCheckout`).** Called by the webhook and by the success page, so it must be safe to run more than once. It retrieves the session from Stripe; if `payment_status` is `paid` it sets the booking to `confirmed`, stores the PaymentIntent id and clears the hold, but only while the booking is still `pending`. If the booking is `cancelled` and not yet refunded (for example, the hold was lost), it refunds the payment with the idempotency key `refund-lost-hold-<booking id>` and records `refunded_at`; if it is already refunded, nothing happens. Every database write checks its error and throws, so a failure is never reported as success.
4. **Success page** `/book/success?session_id=…` runs `fulfillCheckout` (errors ignored) and then shows the booking as stored in the database, read as the signed-in user: `confirmed` → "You're booked!"; `pending` → "Payment is processing", refreshing every 3 seconds; `cancelled` → cancelled notice, mentioning the refund when there is one; `completed`/`no_show` → "already taken place".
5. **Webhook** `POST /api/stripe/webhook` verifies the `Stripe-Signature` header against the raw body with `STRIPE_WEBHOOK_SECRET`. Events already in `stripe_events` are acknowledged and skipped; otherwise the event is handled and its id recorded. A handler error (including a failed database write) returns 500 and the event is not recorded, so Stripe retries.

   | Event | Effect |
   | --- | --- |
   | `checkout.session.completed` | `fulfillCheckout` |
   | `checkout.session.expired` | `pending` booking → `cancelled` |
   | `charge.refunded` | Only for a full refund: `refunded_at` set; a `confirmed` booking → `cancelled` (covers refunds made in the Stripe Dashboard) |

6. **Pay later.** "Pay now" on `/account` (`payBooking`): an open session is reopened; a completed one (paid, webhook not yet processed) is fulfilled on the spot and the booking shows as confirmed; if no session was ever saved and the hold is still active, a new session is created. Leaving Checkout through its back link lands on `/account?payment=cancelled`, which shows a notice.
7. **Cancel** (`cancelBooking`), for the customer's own `pending` or `confirmed` booking:
   - `pending`: expires the open session in Stripe and sets the booking to `cancelled` at once, so the slot is free immediately. If the session turns out to be paid, the booking is confirmed instead and the customer is asked to cancel again for a refund.
   - `confirmed`: allowed until 24 hours before the start. Creates a full refund (idempotency key `refund-<booking id>`) and sets `cancelled`, `cancelled_at`, `refunded_at`.

Writes to bookings go through the admin client (secret key), because customers have no update rights on `bookings` ([database](../database/public.md#access-row-level-security)). The server actions check ownership first by reading the booking as the signed-in user with a `customer_id` filter; `fulfillCheckout` and the webhook act only on the session's state at Stripe. Stripe or database errors inside the actions come back as a message (toast), not as a crashed page; `src/app/(site)/error.tsx` catches anything else.

## Structure

| File | Role |
| --- | --- |
| `origin.ts` | Origin of the current request for Stripe return URLs |
| `checkout.ts` | `createCheckoutSession`, `fulfillCheckout`, `releaseExpiredCheckout`, `markRefunded` (server only) |
| `actions.ts` | `payBooking`, `cancelBooking` server actions |
| `payment-result.tsx` | Success page content |
| `auto-refresh.tsx` | Refreshes the route while payment is processing |
| `src/app/api/stripe/webhook/route.ts` | Webhook endpoint |
| `src/lib/stripe/server.ts` | Lazily created Stripe client |

## Configuration

`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (see `.env.example`). Locally, `stripe listen --forward-to localhost:<port>/api/stripe/webhook` forwards test events and prints the signing secret.

## Known gaps

- No confirmation emails yet (`Planned`).
- Cancellation inside 24 hours is refused; there is no partial refund or fee.

## Related

- [booking.md](booking.md), [account.md](account.md)
- [database/public.md](../database/public.md)
- [decisions/0001-supabase-stripe-vercel.md](../decisions/0001-supabase-stripe-vercel.md)

<!--
sources: [src/features/payments/**, src/app/api/stripe/**, src/lib/stripe/**, src/app/(site)/book/success/**]
-->
