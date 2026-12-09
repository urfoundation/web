# URnetwork Client Manager (Beta)

Web dashboard for managing URnetwork clients, providers, wallets, and network
statistics. Built with React 19, Vite, Tailwind CSS, and Chart.js.

## Development

Create an `.env` file and add `VITE_API_BASE=/api`, so the dev server proxies
API requests (see `vite.config.ts`).

```sh
npm install
npm run dev      # start dev server
npm run build    # production build
npm run lint     # eslint
npm test         # node --experimental-strip-types --test tests/*.test.mjs
```

Node `>=22.6` is required (`engines` in `package.json`; the Makefile builds with
v22.14.0). The tests import the TypeScript sources directly, which needs Node's
type stripping: the flag in `npm test` exists from Node 22.6 (older versions stop
on it), is needed before Node 22.18, and does nothing after.

## A session belongs to the server that issued it

The browser holds one API server for every tab, and each request reads it when it
is made. So a session is good for the server that issued it and for no other, and
a tab must not keep one, or store one that arrives late, once the browser has
been pointed at a different server. "Change Network API" on the sign-in page
makes that change, from any tab, so the dashboard's auth context
(`src/context/AuthContext.tsx`, with the pure helpers in
`src/services/sessionBinding.ts`) binds a session to its server:

- A sign-in notes the server it is made on when it starts. If the browser is set
  to another server when the answer arrives, or 900 ms later when the session
  would be kept, the answer is dropped with a message ("The API server changed
  while you were signing in. Sign in again.") and nothing is stored. An auth code
  is bound to the server it was exchanged on, however long the person takes to
  confirm a switch of accounts.
- The stored session carries a record of its server (`byTokenServer`, written
  before the session). The build's own default server goes by one mark,
  `default`, so a build that moves its default signs nobody out. A tab opens
  signed out when the record names another server; the stored session is left
  where it is, for that server. A session stored by an earlier version has no
  record and is taken as it always was.
- Every tab asks one question, whether the browser is still set to the server its
  session came from: when the storage event arrives, and again when a page is
  restored from the back-forward cache, the window gets the focus or the tab is
  shown (a tab that was not running when the event fired). When the answer is no
  the tab signs itself out, with a message, and takes the stored session out only
  if it is still the one the tab held: another tab may have signed in to
  something newer.

## Branding

The UI follows the URnetwork design system defined in
[urnetwork/elements](https://github.com/urnetwork/elements). Design tokens
(colors, radii, shadows, fonts) live in the `@theme` block of
`src/index.css`; chart colors in `src/theme/chartColors.ts`; per-country
location colors in `src/theme/locationColors.ts`.

**Fonts:** `src/assets/fonts/` contains licensed commercial fonts used across
URnetwork apps — ABC Gravity ([ABC Dinamo](https://abcdinamo.com/typefaces/gravity)),
PP Neue Bit and PP Neue Montreal ([Pangram Pangram](https://pangrampangram.com)).
Do not reuse them outside URnetwork projects.
