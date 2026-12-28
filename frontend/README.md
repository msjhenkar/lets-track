# OfferPath frontend

Use Node.js 24 and npm. From this directory run `npm ci` on the first checkout, then `npm run dev`. Open http://127.0.0.1:5173 or the loopback URL printed by Vite.

Start the Kotlin API separately as described in ../backend-kotlin/README.md. The Vite development server strips /api and proxies to http://127.0.0.1:8000. Adjust vite.config.ts if the API runs on another port. No database credentials or JWT signing secrets belong in the frontend.

Run `npm run build` to type-check and build the client. The proxy is for local development only.

The React app is independent of the older Spring static tracker. Authentication uses a tab-scoped sessionStorage token. All views share the signed-in user's application list. Interviews shows current Interview records. Analytics counts current stages and sources, without inferring historical transitions. Use the board's dropdown or drag a card to update status.

Button, Card and Input in src/components/ui are adapted from the shadcn/ui New York registry (MIT).
