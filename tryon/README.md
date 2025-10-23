Virtual Try‑On Demo (Next.js + Tailwind + Sharp)
================================================

An e‑commerce style demo where users upload a photo and “try on” a garment. The current version performs a simple server‑side overlay using Sharp; you can later plug in a real AI try‑on model.

Stack
-----
- Next.js 16 (App Router)
- TypeScript, Tailwind CSS
- API route with Node.js runtime and Sharp for image processing

Quick start
-----------
1) Install deps (already installed by scaffolding):
```bash
npm install
```

2) Run dev server:
```bash
npm run dev
```
Visit http://localhost:3000

3) Build production:
```bash
npm run build && npm start
```

How it works
------------
- UI in `src/app/page.tsx` lets users upload a person photo and pick a sample garment (or upload a PNG/SVG garment).
- API `src/app/api/tryon/route.ts` reads the uploads, rescales the garment to ~70% of the person image width, and overlays it near the top third. Returns a PNG.
- Sample assets live under `public/garments/`.

Replace the mock with a real AI model
------------------------------------
You can swap the overlay with an AI virtual try‑on service. A common path is using Replicate models.

Example sketch (pseudo‑code):
```ts
// inside POST handler
// send multipart with person + garment to an external API and return its image buffer
const replicateResponse = await fetch("https://api.replicate.com/v1/predictions", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.REPLICATE_API_TOKEN}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    version: "<model-version>",
    input: {
      person_image: await uploadToStorageAndGetUrl(personBuffer),
      garment_image: await uploadToStorageAndGetUrl(garmentBuffer),
    },
  }),
});
// poll until completed, download the output image URL, then return its bytes as the Response
```

Notes and tips
--------------
- Transparent PNG/SVG garments will composite best.
- For better alignment, you’ll need pose/body parsing and 2D/3D garment warping; this demo intentionally keeps it simple.
- If deploying to Vercel, ensure the route uses `export const runtime = "nodejs";` so Sharp runs in the Node runtime.

License
-------
MIT
