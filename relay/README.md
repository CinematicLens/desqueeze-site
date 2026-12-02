# Relay

Postiz-style social media scheduler for the DeSqueeze / Film Suite ecosystem.

## Features

- Compose once for X, LinkedIn, Instagram, Facebook, Threads, Bluesky, YouTube, TikTok
- Week calendar, queue, drafts, schedule, publish now
- Connect demo social accounts immediately
- Due-post worker via `/api/publish/tick`
- Live API hooks ready for `X_*`, `LINKEDIN_ACCESS_TOKEN`, `BLUESKY_*` secrets
- **YouTube Studio OAuth upload** (`/app/youtube`): Google sign-in in the browser, resumable upload straight into your channel / Studio, optional `publishAt` schedule
- **Coming soon:** auto-post to X / LinkedIn / Instagram (still needs a server or separate OAuth wrappers)

## YouTube Studio setup

1. Google Cloud Console → enable **YouTube Data API v3**
2. Create **OAuth client ID** type **Web application**
3. Authorized JavaScript origins: `http://localhost:3000` (and your production origin)
4. Paste the Client ID into Relay → **YouTube**, or set `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
5. Click **Connect YouTube (OAuth)** → upload → open the video in Studio

## Run

```bash
cd relay
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → **Open Relay**.

## Scripts

| Command         | Action                |
| --------------- | --------------------- |
| `npm run dev`   | Local development     |
| `npm run build` | Production build      |
| `npm run start` | Serve production build |
