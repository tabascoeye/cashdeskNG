# Project Memory

CashdeskNG is a small kiosk-style cash/credit desk for RaumZeitLabor. The stack is React 18 with Create React App, MUI v5, lucide/MUI icons, axios, Express 4, and sqlite3 callbacks. Dev runs with `npm run dev`; server defaults to port 5001 and serves the CRA build in production.

Architecture: `src/App.js` owns navigation, initial data fetches, the full in-memory users list, products, transactions, credit limits, and toast state. Main UI is `MainPage` -> `UserGrid`; user credit and purchases are in `UserPage`; product admin is `ConfigPage`/`ProductForm`; dashboard is `StatsPage` plus `ActivityHeatmap`. Backend routes are thin CRUD wrappers over `server/models/*`, with schema/init in `server/scripts/init-db.js`.

Dev networking: the frontend may be opened from another LAN device, so the default axios API base follows `window.location.hostname` and uses port `5001` (`emeril.labor.rzl.so`, `emeril.local`, `localhost`, etc.). Use `REACT_APP_API_URL` for a full backend override, or `REACT_APP_API_HOST`/`REACT_APP_API_PORT` for cases like a dev frontend talking to `libella.rzl.so`. Production builds served by Express use same-origin `/api`. CORS is permissive by default for internal/LAN use, or can be restricted with comma-separated `CORS_ORIGINS`.

Important current risks:
- Credit updates are not atomic: limit check, user update, and transaction insert happen as separate DB operations.
- Users are intentionally loaded as a complete SPA dataset; future speedups should use rendering optimization, lighter payloads, caching, or background refresh instead of making current page data canonical.
- No committed tests; `npm test -- --watchAll=false` exits with no tests found. `npm run build` succeeds.
- User/product update models build SQL column names from request keys without a whitelist.
- Tech debt: CRA/react-scripts, plain JS, duplicated theme sources, callback sqlite3, mixed UI/icon patterns, native `prompt`/`alert`.

Product/security context: no auth is intentionally required for now. This is an internal-network, trust-based credit system for a local club, so auth should not be treated as a primary concern unless deployment assumptions change.

Preferred next changes: add API/service tests around credit ledger invariants, move credit update + transaction create into one SQLite transaction, introduce validation/whitelists, keep stats/search/direct user views backed by the complete app user state, then consider Vite + TypeScript + React Router.
