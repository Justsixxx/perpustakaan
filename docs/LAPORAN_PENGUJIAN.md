# Laporan Pengujian Fungsional

Isi kolom **Hasil** (Berhasil/Gagal) dan **Bukti** (nama berkas tangkapan layar) setelah kamu menjalankan tiap skenario.
Akun admin awal: `admin@perpus.test` / `admin123`.

| No | Modul | Skenario | Langkah | Hasil yang diharapkan | Hasil | Bukti |
|---|---|---|---|---|---|---|
| 1 | Auth | Registrasi anggota | Isi form Daftar dengan data valid | Akun dibuat, diarahkan ke Masuk | | |
| 2 | Auth | Registrasi email ganda | Daftar dengan email yang sama | Pesan "Email sudah terdaftar" | | |
| 3 | Auth | Login benar | Masuk dengan akun valid | Masuk ke /buku, menu berubah | | |
| 4 | Auth | Login salah | Password salah | Pesan "Email atau password salah" | | |
| 5 | Auth | Route guard | Buka /buku tanpa login | Dialihkan ke /login | | |
| 6 | Auth | Logout | Klik Keluar | Token terhapus, ke /login | | |
| 7 | Buku | Lihat katalog | Buka /buku | Daftar buku tampil | | |
| 8 | Buku | Cari buku | Ketik kata kunci | Daftar tersaring | | |
| 9 | Buku | Tambah buku (admin) | Isi form valid | Buku muncul di katalog | | |
| 10 | Buku | Validasi form | Kosongkan judul | Pesan galat validasi | | |
| 11 | Buku | Ubah buku (admin) | Klik Ubah, simpan | Data berubah | | |
| 12 | Buku | Hapus buku (admin) | Klik Hapus, konfirmasi | Buku hilang | | |
| 13 | Otorisasi | Anggota biasa | Login sebagai anggota | Form buku & menu Anggota tidak tampil | | |
| 14 | Anggota | CRUD anggota (admin) | Tambah, ubah, hapus | Sesuai aksi | | |
| 15 | Peminjaman | Pinjam buku | Pilih buku, catat | Stok buku berkurang 1 | | |
| 16 | Peminjaman | Stok habis | Pinjam buku stok 0 | Ditolak "Stok buku habis" | | |
| 17 | Peminjaman | Kembalikan | Klik Kembalikan | Status dikembalikan, stok +1 | | |
| 18 | Peminjaman | Kembalikan dua kali (via Postman) | PUT dua kali | Kedua ditolak 400 | | |
| 19 | Native | Kamera di APK | Tambah buku, Ambil foto sampul | Kamera terbuka, pratinjau tampil, tersimpan | | |
| 20 | Native | Tolak izin kamera | Tolak izin | Aplikasi tidak crash, form tetap bisa disimpan | | |
| 21 | APK | Terhubung ke API | Jalankan APK di HP/emulator | Data katalog termuat | | |
| 22 | Error | API mati | Matikan backend | Pesan "Server tidak dapat dihubungi" | | |
