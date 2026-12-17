# Aplikasi Perpustakaan (Tugas 3, 4, dan 5)

```
perpustakaan/
├── backend/    Tugas 3 & 5: Express + TypeORM + PostgreSQL + Zod + bcryptjs + JWT
├── frontend/   Tugas 4 & 5: SvelteKit (SPA, adapter-static) + Capacitor (Android)
└── docs/       API.md, LAPORAN_PENGUJIAN.md, koleksi Postman
```

Prasyarat: Node.js 20+ (LTS), PostgreSQL, Postman. Untuk APK: Android Studio dan JDK 21 (sesuai Capacitor 7).

## 1. Backend (Tugas 3)
1. Buat database kosong: `createdb perpustakaan` (atau lewat pgAdmin).
2. `cd backend`, lalu `npm install`.
3. Edit `.env` (salinan `.env.example`): sesuaikan `DB_USER`, `DB_PASSWORD`, dan ganti `JWT_SECRET`.
4. `npm run dev`. Tabel dibuat otomatis (TypeORM `synchronize`), akun admin dan 3 buku contoh ditambahkan saat pertama jalan.
5. Cek `http://localhost:3000/api/health`.

Pengujian Postman: impor `docs/Perpustakaan.postman_collection.json`, jalankan folder **Auth > Login Admin** lebih dulu (token tersimpan otomatis), lalu request lainnya. Dokumentasi endpoint ada di `docs/API.md`.

## 2. Frontend (Tugas 4)
1. `cd frontend`, `npm install`.
2. `.env` berisi `PUBLIC_API_URL=http://localhost:3000/api`.
3. `npm run dev`, buka `http://localhost:5173`.
4. Masuk sebagai admin untuk mengelola buku, anggota, dan peminjaman. Akun baru dari halaman Daftar berperan anggota.

Build SPA: `npm run build` menghasilkan folder `build/` (satu `index.html`).

## 3. APK Android (Tugas 5)
Nilai `PUBLIC_API_URL` disisipkan saat build, jadi ubah dulu sebelum `npm run build`:
- Emulator Android: `http://10.0.2.2:3000/api`
- HP asli: `http://<IP-LAPTOP>:3000/api` (satu Wi-Fi; izinkan port 3000 di firewall)

```bash
cd frontend
npm run build
npx cap add android        # sekali saja
npx cap sync android
npx cap open android       # membuka Android Studio
```
Di `android/app/src/main/AndroidManifest.xml`, tambahkan di dalam `<manifest>` (di luar `<application>`):
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
```
Di Android Studio: **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Hasil: `android/app/build/outputs/apk/debug/app-debug.apk`. Atau lewat terminal: `cd android && ./gradlew assembleDebug`.

Setiap mengubah kode frontend: `npm run cap:sync` lalu build ulang APK.

## Fitur native
Kamera (`@capacitor/camera`): di form buku (admin), tombol **Ambil foto sampul** membuka kamera/galeri di APK. Di browser, tombol yang sama membuka pemilih berkas. Foto dikecilkan lalu disimpan di kolom `sampul`.

## Pemetaan ke tugas
| Ketentuan | Lokasi |
|---|---|
| Tugas 3: Express, routing, logger | `backend/src/app.ts`, `routes/`, `middleware/logger.ts` |
| MVC + Zod | `entities/` (model), `controllers/`, `schemas.ts` |
| TypeORM + PostgreSQL | `data-source.ts`, `entities/` |
| bcryptjs + JWT | `controllers/auth.controller.ts`, `middleware/auth.ts` |
| Error, CORS, anti SQL Injection | `middleware/error-handler.ts`, `app.ts`, query terparameter |
| Tugas 4: $state/$derived, props, form | `frontend/src/routes/**/+page.svelte` |
| Routing/layout, guard, logout | `routes/+layout.svelte`, `+page.ts`, `lib/auth.svelte.ts` |
| Fetch async/await, loading/error | `lib/api.ts`, halaman Buku/Anggota/Peminjaman |
| Tugas 5: Capacitor, native | `capacitor.config.ts`, `lib/native.ts` |
| Desain database (ERD) | `docs/ERD.md` |
| Komponen dengan props dan style | `frontend/src/lib/components/BukuCard.svelte` |
| Pengujian | `docs/LAPORAN_PENGUJIAN.md` |
