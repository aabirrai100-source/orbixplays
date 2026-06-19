# OrbixPlays — Standalone

Independent rebuild of the OrbixPlays game-key store. No Hostinger, Horizons, or
PocketBase. Plain Vite + React + Tailwind. Host it anywhere (Vercel, Netlify,
Cloudflare Pages, a VPS, etc.).

## Run locally
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build into /dist
npm run preview      # preview the build
```

## Where things live
- `src/App.jsx` — the whole app (theme, pages, cart, checkout, chat).
- `src/data/games.json` — the 226-game catalog. Edit/add/remove games here.
- `src/index.css` — Tailwind entry. Visual theme is injected from `STYLES` in App.jsx.

## Editing the catalog
Each game looks like:
```json
{ "id": "elden-ring", "title": "Elden Ring", "genre": "RPG",
  "price": 60, "discount": 0, "status": "released",
  "description": "..." }
```
`id` must be unique. `discount` is a percentage (0–100).

## Payments (Razorpay / PayPal)  — IMPORTANT
The checkout UI is complete and clickable, but the actual charge is a STUB.
Search `PAYMENT INTEGRATION POINT` in `src/App.jsx`.

Wire it safely (secret key stays on a server you control):
1. Create a tiny backend endpoint `POST /api/create-order` that uses your
   Razorpay/PayPal SECRET key to create an order and returns an order id.
2. In `startPayment()`, call that endpoint, then open the Razorpay checkout
   (or render PayPal Buttons) with the returned id.
3. Verify the payment signature on your server before fulfilling.
Never place a secret key in this front-end project. Publishable/client ids
(`VITE_RAZORPAY_KEY_ID`, `VITE_PAYPAL_CLIENT_ID`) are the only keys that belong here.

## Claude chat assistant
The widget works now with a scripted recommender. To power it with Claude:
1. Create a backend endpoint `POST /api/chat` that holds your `ANTHROPIC_API_KEY`
   and calls the Anthropic Messages API (model e.g. claude-opus-4-8).
2. Set `USE_BACKEND = true` near the `ChatWidget` component in `src/App.jsx`.
The browser must never see the API key — it only calls your `/api/chat`.

## Maintaining with Claude Code
Open this folder in Claude Code and ask it to: add games, build the
`/api/create-order` + `/api/chat` endpoints, connect Razorpay/PayPal, add auth,
or restyle. The code is plain React with no framework lock-in.



## Home layout
The home page uses a split hero: an auto-advancing `Latest Releases` slider
(pauses on hover) beside a manual `Upcoming / Pre-Book` panel, followed by a
CSS-keyframe infinite review marquee that starts when scrolled into view
(IntersectionObserver). No WebGL/3D — pure CSS/React layout.
