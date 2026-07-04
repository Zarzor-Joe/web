# 200-Day Study Calendar

A full website version of the 200-day study calendar — with real user accounts, a server, and an achievements system. Built to match the glass/gradient animated look you sent (blurred floating color blobs, frosted glass cards, smooth transitions).

---

## ✨ What's included

**Accounts & server**
- Sign up / log in (passwords hashed with bcrypt, sessions via JWT)
- Your calendar, notes, settings, and to-dos are saved to *your account* on the server — log in from any device and it's all there
- 🏆 **Achievements** — badges that unlock automatically as you clear days, build login streaks, finish to-dos, and more, with an animated unlock toast + badge pop
- 🔥 Login streak tracking

**Everything from the previous versions**
- 🗓️ 200-day calendar in 4 phases, click-to-cycle status, notes box on every day, collapsible phases
- ✅ To-do list · 🍅 Pomodoro timer · 🌤️ Weather (Open-Meteo, no key needed) · 📝 Scratchpad
- 💬 Daily quote · 🔍 Multi-engine search (Google/Bing/DuckDuckGo/YouTube)
- 🔗 Editable quick links · 🖼️ Background upload + slideshow · 🎨 Theme color + light/dark mode
- 🎵 Spotify mini-player (embed) · 🎬 Video player (YouTube or direct file link)
- ⏱️ Stopwatch · 🕒 Live clock
- ↕️ Collapse/expand any widget, plus Collapse All / Expand All

**Look & feel**
- Animated gradient blobs drifting slowly behind everything
- Frosted glass cards (blurred, translucent) for every panel, on both the login screen and the dashboard
- Smooth fade/slide transitions between login ↔ dashboard, and a bouncy pop when a badge unlocks

---

## 🚀 Running it

You'll need [Node.js](https://nodejs.org) installed (v18 or newer recommended).

```bash
cd 200-day-study-calendar
npm install
npm start
```

Then open **http://localhost:3000** in your browser. Create an account, and you're in.

Your data is stored in a `data/` folder that's created automatically next to `server.js` (one JSON file per user, plus a `users.json` file). Nothing leaves your machine unless you deploy it somewhere.

---

## ☁️ Putting it online

I can't host this for you directly, but since it's a normal Node/Express app, any of these will work with a free tier:

- **Render** (render.com) — connect a GitHub repo, pick "Web Service," it detects `npm start` automatically
- **Railway** (railway.app) — similar one-click deploy from a repo
- **Fly.io** — `fly launch` in this folder

Whichever you pick, just make sure the `data/` folder persists between deploys (use a persistent volume/disk if the platform offers one) — otherwise accounts reset on every redeploy.

---

## 🔐 A few honest notes

- This is a solid setup for personal or small-group use. It is **not** hardened for large-scale public deployment (e.g., there's no rate-limiting on login attempts, and the JSON-file storage isn't built for high concurrency). For a small number of users tracking their own study progress, it's reliable.
- **Spotify** is an embedded player for public links you paste in — it's not connected to your Spotify account, so it can't show "currently playing elsewhere." That needs Spotify's own OAuth login, which isn't included.
- Background images are stored as part of your account data. Very large or many images will make your account's data file bigger — that's fine for personal use, just don't upload dozens of huge photos.

---

## 🛠 Technologies

- Backend: Node.js, Express, bcryptjs, jsonwebtoken, simple JSON-file storage (no database server needed)
- Frontend: vanilla HTML/CSS/JS, no build step
- Weather: [Open-Meteo](https://open-meteo.com) (free, no API key)

---

## License

MIT
