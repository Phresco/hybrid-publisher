# Hybrid Publisher Service

A tiny Node/TypeScript server that accepts a publish payload, turns Markdown into layout HTML, generates placeholder images, uploads them to WordPress, and creates a draft post.

## One‑time setup (no coding)
1) Create a free account on a simple host (Glitch/Replit/Render).
2) Upload this folder or connect your Git repo.
3) Make sure the start command is **npm start** (this runs `tsx src/index.ts`).
4) When it boots, visit `/health` on your app's URL. You should see `{ "ok": true }`.

## How to test
Use a REST client (e.g., Postman/Hoppscotch) to POST to:
```
POST https://YOUR-APP-URL/publish
Content-Type: application/json
```
Body: see `demo-payload.json` in this folder. Replace:
- `base_url` with your WordPress site (e.g., https://example.com)
- `username` with your WP username (create an **Application Password** in WP)
- `password` with that application password

If it works, your WordPress will have a **Draft** post with images in the Media Library.

## WordPress: creating an Application Password
- In WP Admin, go to **Users → Profile** (or Your Profile).
- Find **Application Passwords**, name it (e.g., "Hybrid Publisher"), click **Add New**.
- Copy the generated password; paste it in the payload's `password` field.

## Next steps
- Swap the placeholder image generator in `src/lib/images.ts` with your real image provider.
- Harden with auth (e.g., check an `X-API-Key` header) and HTTPS only.