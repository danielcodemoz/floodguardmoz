# Distributing FloodGuard to students (no install)

Students should **not** copy `node_modules` or run `npm install`. Choose one approach below.

## Option A — Share a link (recommended)

Deploy once online; students only open a URL in Chrome/Edge.

1. Push the project to GitHub (without `node_modules` / `.next`).
2. Import at [Vercel](https://vercel.com) (free tier).
3. Add environment variables from `.env.example` (optional: `GROQ_API_KEY`, WhatsApp, Sentinel).
4. Use Vercel’s **Postgres** or keep **SQLite** only for demos with limited persistence — for class demos, the portable kit (Option B) is simpler for SQLite.

Share: `https://your-project.vercel.app`

**Pros:** No files to copy, works on phones/tablets, always one click.  
**Cons:** Needs internet; you configure hosting once.

---

## Option B — USB / ZIP “click to open” (offline-capable)

You build a **student kit** on your PC once. Students double-click **`OPEN WEBSITE.bat`**.

### Build the kit (teacher, once)

```powershell
cd C:\wamp64\www\floodguard-mozambique
npm install
npm run build:student-kit
```

Output folder:

```text
dist\FloodGuard-Student\
  OPEN WEBSITE.bat      ← students click this
  OPEN WEBSITE.vbs      ← same, alternate launcher
  LEIA-ME.txt
  runtime\node\         ← portable Node (no install)
  app\                  ← pre-built website + database
```

### Give to students

1. Zip the entire `FloodGuard-Student` folder (~150–250 MB with Node included).
2. Send via USB, Google Drive, or school share.
3. Students **unzip** anywhere (e.g. Desktop) and double-click **`OPEN WEBSITE.bat`**.
4. Browser opens `http://127.0.0.1:3000` — no npm, no Node install.

### If SmartScreen blocks the `.bat`

Tell students: **More info → Run anyway** (you built the package).

### Rebuild after you change the project

```powershell
npm run build:student-kit
```

---

## Option C — Classroom server

Run on one classroom PC:

```powershell
npm run build
npm start
```

Students open `http://<teacher-pc-ip>:3000` on the same Wi‑Fi. Only the teacher machine needs the project installed.

---

## What NOT to send students

| Do not send | Why |
|-------------|-----|
| Full repo with `node_modules` | 45k+ files, ~1 GB |
| Only source code without the kit | They would need `npm install` |
| `.next` from your machine alone | Not enough without `standalone` + Node |

---

## Quick comparison

| Method | Student steps | Internet | Offline |
|--------|---------------|----------|---------|
| **Link (Vercel)** | Open URL | Required | No |
| **Student kit (bat)** | Unzip → double-click | Optional* | Yes |
| **Class server** | Open teacher’s IP | LAN only | Yes (LAN) |

\* Live weather/alerts still use public APIs when online.
