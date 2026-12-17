# Dokumentasi Endpoint API Perpustakaan

Base URL: `http://localhost:3000/api`

Semua respons memakai envelope:
- Sukses: `{ "success": true, "message": "...", "data": ... }`
- Galat: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errors` hanya untuk validasi Zod)

Autentikasi: header `Authorization: Bearer <token>` (token dari `/auth/login`).

| Metode | Path | Akses | Keterangan |
|---|---|---|---|
| GET | /health | Publik | Cek API hidup |
| POST | /auth/register | Publik | Daftar anggota baru (`nama`, `email`, `password` min 6) |
| POST | /auth/login | Publik | Login, mengembalikan `token` dan data anggota |
| GET | /auth/me | Login | Profil pengguna dari token |
| GET | /buku?q= | Publik | Daftar buku, pencarian judul/penulis/ISBN |
| GET | /buku/:id | Publik | Detail buku |
| POST | /buku | Admin | Tambah buku (`judul`, `penulis`, `isbn`, `stok`, `sampul?`) |
| PUT | /buku/:id | Admin | Ubah buku (sebagian field boleh) |
| DELETE | /buku/:id | Admin | Hapus buku |
| GET | /anggota | Admin | Daftar anggota |
| GET | /anggota/:id | Admin | Detail anggota |
| POST | /anggota | Admin | Tambah anggota (`nama`, `email`, `password`, `role`) |
| PUT | /anggota/:id | Admin | Ubah anggota (`password` opsional) |
| DELETE | /anggota/:id | Admin | Hapus anggota (tidak bisa akun sendiri) |
| GET | /peminjaman | Login | Admin: semua; anggota: milik sendiri |
| GET | /peminjaman/:id | Login | Detail peminjaman (milik sendiri atau admin) |
| POST | /peminjaman | Login | Catat peminjaman (`bukuId`, `anggotaId` hanya dipakai admin); stok berkurang 1 |
| PUT | /peminjaman/:id | Login | Kembalikan buku (`tanggalKembali?`); stok bertambah 1 |
| DELETE | /peminjaman/:id | Admin | Hapus catatan (stok dipulihkan bila masih dipinjam) |

## Kode status
200 OK, 201 Created, 400 validasi/aturan bisnis (mis. stok habis), 401 token tidak ada/tidak valid, 403 tidak berhak, 404 tidak ditemukan, 409 data unik ganda (email/ISBN), 413 body terlalu besar, 500 galat server.

## Contoh
```http
POST /api/auth/login
{ "email": "admin@perpus.test", "password": "admin123" }

POST /api/buku            (tanpa field penulis)
-> 400 { "success": false, "message": "Data tidak valid",
         "errors": [{ "field": "penulis", "message": "Required" }] }
```

## Keamanan
- Password di-hash dengan bcryptjs (10 rounds), tidak pernah dikembalikan oleh API.
- JWT ditandatangani dengan `JWT_SECRET`, masa berlaku `JWT_EXPIRES_IN`.
- Semua query memakai repository/query builder TypeORM dengan parameter terikat (`:email`, nilai `ILike`), sehingga aman dari SQL Injection.
- Input divalidasi Zod; CORS aktif; galat ditangani terpusat.
