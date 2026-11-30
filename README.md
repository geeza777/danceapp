# Ovila (working name)

Booking and payments for self-employed teachers, starting with ballroom and Latin dance teachers in London.

Teachers set their hours, lessons and prices once, then share one link (Instagram bio, WhatsApp, or embedded on their website). Students pick a time and choose how to pay (cash at the lesson, bank transfer, or card), and the lesson lands in the teacher's diary. Teachers see who still owes them and mark cash and transfers as received. Ovila is a teacher subscription (proposed: Solo £12 and Pro £24 a month, 30-day free trial), with no fee on bookings.

## What's in the prototype

- **Landing page** (`/`): what the product is and who it's for.
- **Teacher app** (`/teacher`): diary of upcoming lessons, share link and website embed code, lessons and prices (private, couple, group, lesson packs), weekly teaching hours across venues, which payment methods students can choose (cash, transfer, card in full or as a deposit), a "Waiting for payment" list for lessons taught but not paid, cancellation policy, booking rules and the subscription plan (simulated).
- **Public booking page** (`/sofia`, or `/sofia?embed=1` for the website embed): pick a lesson, date and time, enter details (partner name for couple lessons), choose cash, transfer or card, accept the policy, pay by card in Stripe test mode (simulated) if chosen, get a confirmation. The booking appears in the teacher's diary.

Prototype limits: one demo teacher, data stays in the browser (localStorage), card payments and subscription billing are simulated, no emails are sent.

## Preview

Netlify builds a free Deploy Preview for this pull request at https://deploy-preview-1--ovila-prototype.netlify.app. Production deploys from `main` use Netlify credits, so the prototype is shared from the preview until it is ready to go live.

## Tech

Expo SDK 57 with Expo Router and React Native Web, so the same code can ship to the web now and to iOS and Android later.

```bash
npm install
npm run web          # dev server
npm run build:web    # static export to dist/ (deployed to Netlify)
npx tsc --noEmit     # typecheck
```

Code layout: routes in `src/app`, UI kit in `src/components/ui.tsx`, data model in `src/lib/types.ts`, slot logic in `src/lib/slots.ts`, local store in `src/lib/store.tsx` (shaped so a Supabase backend can replace it).
