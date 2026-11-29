# SpideyDabba Frontend

SpideyDabba React single-page application built with Vite, React Router, the native Fetch API, and React Context.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if the backend URL differs.
3. Start the backend, then run `npm run dev`.

The default API URL is `http://localhost:5000/api`. The dev server is available at `http://localhost:5173`.

## Available scripts

- `npm run dev` — start the Vite development server.
- `npm run build` — create a production build in `dist`.
- `npm run preview` — preview the production build.
- `npm run lint` — check the frontend with Oxlint.

The auth context restores sessions through the refresh-token cookie and exposes `authFetch` for protected API requests. Customer, cook, and admin routes are guarded by role.
