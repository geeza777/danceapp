# Ovila (working name)

Booking and payments for self-employed teachers, starting with ballroom and Latin dance teachers in London.

Teachers set their hours, lessons and prices once, then share one link (Instagram bio, WhatsApp, or embedded on their website). Students pick a time, pay or leave a deposit, and the lesson lands in the teacher's diary.

## What's in the prototype

- **Landing page** (`/`): what the product is and who it's for.
- **Teacher app** (`/teacher`): diary of upcoming lessons, share link and website embed code, lessons and prices (private, couple, group, lesson packs), weekly teaching hours across venues, payment mode (full, deposit, pay on the day), cancellation policy and booking rules.
- **Public booking page** (`/sofia`, or `/sofia?embed=1` for the website embed): pick a lesson, date and time, enter details (partner name for couple lessons), accept the policy, pay in Stripe test mode (simulated), get a confirmation. The booking appears in the teacher's diary.

Prototype limits: one demo teacher, data stays in the browser (localStorage), payments are simulated, no emails are sent.

## Tech

Expo SDK 57 with Expo Router and React Native Web, so the same code can ship to the web now and to iOS and Android later.

```bash
npm install
npm run web          # dev server
npm run build:web    # static export to dist/ (deployed to Netlify)
npx tsc --noEmit     # typecheck
```

Code layout: routes in `src/app`, UI kit in `src/components/ui.tsx`, data model in `src/lib/types.ts`, slot logic in `src/lib/slots.ts`, local store in `src/lib/store.tsx` (shaped so a Supabase backend can replace it).
