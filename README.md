# PDF Client

A React app that generates a PDF receipt from a form and downloads it automatically.

This is the frontend half of a client/server pair — it needs the companion Express + Puppeteer server (in the sibling `pdfs/server` project) running to actually generate PDFs.

## Development

1. Start the backend server first (see `pdfs/server`), which listens on port 5001 by default.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` if the server isn't at `http://localhost:5001`.
3. Run:

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Note: this app has no built-in backend, so a static deploy (e.g. GitHub Pages) will only work if `VITE_API_URL` points to a publicly reachable, deployed instance of the server.
