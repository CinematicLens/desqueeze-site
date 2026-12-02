# Relay

Postiz-style social media scheduler for the DeSqueeze / Film Suite ecosystem.

## Features

- Compose once for X, LinkedIn, Instagram, Facebook, Threads, Bluesky, YouTube, TikTok
- Week calendar, queue, drafts, schedule, publish now
- Connect demo social accounts immediately
- Due-post worker via `/api/publish/tick`
- Live API hooks ready for `X_*`, `LINKEDIN_ACCESS_TOKEN`, `BLUESKY_*` secrets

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
