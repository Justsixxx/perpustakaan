import bcrypt from "bcryptjs";
import { config } from "./config";
import { anggotaRepository, bukuRepository } from "./data-source";

// Membuat akun admin awal dan beberapa buku contoh bila tabel masih kosong.
export async function seedAwal(): Promise<void> {
  const anggota = anggotaRepository();
  if (!(await anggota.findOneBy({ email: config.admin.email.toLowerCase() }))) {
    await anggota.save(
      anggota.create({
        nama: config.admin.nama,
        email: config.admin.email.toLowerCase(),
        password: await bcrypt.hash(config.admin.password, 10),
        role: "admin",
      }),
    );
    console.log(`Akun admin dibuat: ${config.admin.email}`);
  }

  const buku = bukuRepository();
  if ((await buku.count()) === 0) {
    await buku.save([
      buku.create({ judul: "Dasar REST", penulis: "A. Penulis", isbn: "978-1-2345-678-9", stok: 3, sampul: null }),
      buku.create({ judul: "Pengenalan Svelte", penulis: "B. Penulis", isbn: "978-1-2345-679-6", stok: 5, sampul: null }),
      buku.create({ judul: "Arsitektur Web", penulis: "C. Penulis", isbn: "978-1-2345-680-2", stok: 2, sampul: null }),
    ]);
    console.log("Data buku contoh dibuat");
  }
}
