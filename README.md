# FloodGuard Mozambique

**Ao vivo:** [https://danielcodemoz.github.io/floodguardmoz/](https://danielcodemoz.github.io/floodguardmoz/)  
Portfólio: [danielpro.dev](https://danielpro.dev)

Cockpit estático em português publicado a partir de `docs/` no GitHub Pages. Os alertas e as pessoas em zonas baixas são locais e ilustrativos. A meteorologia de hoje (temperatura, chuva em mm e probabilidade) vem do Open-Meteo para Maputo, Gaza, Sofala, Zambézia e Nampula; se a API falhar, o painel diz «indisponível» ou mostra a última leitura, sem inventar chuva. «Sugerir risco pela chuva» só altera o risco das províncias cuja leitura chegou.

Humanitarian-grade Next.js cockpit blending flood synthesis, cyclone rehearsals, electricity disruption modeling, multilingual AI assistance (Groq optional), SQLite persistence, and Leaflet GIS overlays tuned for Mozambique corridors.

## Click-to-open workflow

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

- Requires **Node.js 18+** (`npm install` restores dependencies locally — typical footprint ~380 MB inside `node_modules`).
- SQLite ships via Prisma (`DATABASE_URL=file:./prisma/dev.db`). Run `npm run db:reset` anytime to rebuild demo telemetry from [`prisma/seed.ts`](prisma/seed.ts).
- Duplicate `.env.example` → `.env` and optionally add `GROQ_API_KEY` from [Groq Console](https://console.groq.com). Without the key the assistant gracefully falls back to multilingual canned replies.

## Featured stacks

- **Frontend**: Next.js 15 · React 19 · Tailwind CSS v4 · Radix primitives · Framer Motion · Recharts · Leaflet/OSM · Lucide · Sonner.
- **Backend**: Route handlers · Prisma ORM · SQLite file DB · streamed Groq completions (`llama-3.3-70b-versatile`).
- **Offline**: Lightweight [`public/sw.js`](public/sw.js) precaches `/`, `/offline`, `/education`, `/dashboard`.

## Deployment notes

Run `npm run build` then `npm start` for production bundles. Configure persistent storage if expecting heavy `/public/uploads` usage.

## Folder size & transferring the project

The app source is **~130 files**. If you see **5,000+ files** or **1+ GB**, almost all of that is **regeneratable**:

| Folder | Typical size | Safe to delete? | Restore with |
|--------|--------------|-----------------|--------------|
| `node_modules/` | ~900 MB, ~45k files | Yes (before copying) | `npm install` |
| `.next/` | ~650 MB (after build) | Yes | `npm run dev` or `npm run build` |
| `prisma/dev.db` | small | Yes (demo data) | `npm run db:reset` |

**Do not copy** `node_modules` or `.next` to a USB stick or another PC — copy the project without them.

### Quick cleanup (keeps dependencies)

```powershell
npm run clean
```

Removes `.next` and other caches. Run `npm run dev` afterward.

### Full cleanup (smallest folder on disk)

```powershell
npm run clean:full
npm install
npm run db:reset
npm run dev
```

### Create a small ZIP for transfer (developers)

```powershell
npm run pack
```

Writes `floodguard-mozambique-YYYYMMDD-HHmm.zip` next to the project folder (~few MB). On the new machine: unzip → `npm install` → `npm run db:reset` → `npm run dev`.

## Students: click to open (no install)

**Best for classrooms:** see **[docs/TEACHER-DISTRIBUTION.md](docs/TEACHER-DISTRIBUTION.md)**.

| Approach | Student experience |
|----------|-------------------|
| **Online link** | Open `https://…` in the browser (you deploy once on Vercel) |
| **Student kit** | Unzip folder → double-click **`OPEN WEBSITE.bat`** |

Build the offline kit on your PC:

```powershell
npm run build:student-kit
```

Send students the `dist\FloodGuard-Student` folder (zip it). They do not install Node or npm.

---

Crafted as a resilient rehearsal sandbox — validate against authoritative institutional forecasts before operational reliance.
