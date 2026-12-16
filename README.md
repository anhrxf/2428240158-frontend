# Katalog Streaming — Frontend

Frontend React + Vite untuk API Katalog Streaming. Repository frontend ini bernama `2428240158-frontend`; `.gitignore` mengecualikan `node_modules/`, `dist/`, dan `.env`.

## Menjalankan aplikasi

Persyaratan: Node.js, npm, dan backend yang tersedia di `http://localhost:3000`.

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Vite berjalan di `http://localhost:5173` dan meneruskan permintaan `/api` ke backend. `VITE_API_URL=/api` juga merupakan nilai default bila file `.env` tidak dibuat.

## Pemeriksaan

```powershell
npm run lint
npm run build
```
