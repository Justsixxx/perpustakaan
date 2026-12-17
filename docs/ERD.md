# Desain Database Perpustakaan (PostgreSQL)

Database: `perpustakaan`. Tabel dibuat otomatis oleh TypeORM (`synchronize: true`) dari kelas di `backend/src/entities/`.

## ERD

```mermaid
erDiagram
    ANGGOTA ||--o{ PEMINJAMAN : "melakukan"
    BUKU    ||--o{ PEMINJAMAN : "dipinjam dalam"

    ANGGOTA {
        int id PK
        varchar nama
        varchar email UK
        varchar password "hash bcrypt"
        varchar role "admin | anggota"
        timestamp createdAt
    }
    BUKU {
        int id PK
        varchar judul
        varchar penulis
        varchar isbn UK
        int stok
        text sampul "data URL foto, boleh null"
        timestamp createdAt
    }
    PEMINJAMAN {
        int id PK
        int anggotaId FK
        int bukuId FK
        date tanggalPinjam
        date tanggalKembali "null bila belum kembali"
        varchar status "dipinjam | dikembalikan"
        timestamp createdAt
    }
```

## Relasi
- Satu anggota dapat memiliki banyak peminjaman (1 : N), kunci asing `peminjaman.anggotaId`.
- Satu buku dapat muncul di banyak peminjaman (1 : N), kunci asing `peminjaman.bukuId`.
- Keduanya `ON DELETE CASCADE`: menghapus anggota atau buku ikut menghapus riwayat peminjamannya.
- `anggota.email` dan `buku.isbn` unik (galat 409 bila ganda).

## Mengekspor database (output "database" tugas)
Jalankan setelah backend pernah berjalan dan tabel terisi:

```bash
pg_dump -U postgres -d perpustakaan --no-owner -f docs/perpustakaan.sql
```

Memulihkan di komputer lain:

```bash
createdb -U postgres perpustakaan
psql -U postgres -d perpustakaan -f docs/perpustakaan.sql
```
