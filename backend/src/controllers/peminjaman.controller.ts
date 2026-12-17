import { Request, Response } from "express";
import { AppDataSource, peminjamanRepository } from "../data-source";
import { Anggota } from "../entities/Anggota";
import { Buku } from "../entities/Buku";
import { Peminjaman } from "../entities/Peminjaman";
import { getUser } from "../middleware/auth";
import { idSchema, peminjamanSchema, pengembalianSchema } from "../schemas";
import { HttpError } from "../utils/HttpError";

const hariIni = () => new Date().toISOString().slice(0, 10);

// Admin melihat semua peminjaman; anggota hanya miliknya sendiri.
export async function listPeminjaman(req: Request, res: Response) {
  const user = getUser(req);
  const data = await peminjamanRepository().find({
    where: user.role === "admin" ? {} : { anggota: { id: user.id } },
    order: { id: "DESC" },
  });
  res.json({ success: true, data });
}

export async function getPeminjaman(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const user = getUser(req);
  const data = await peminjamanRepository().findOneBy({ id });
  if (!data) throw new HttpError(404, "Peminjaman tidak ditemukan");
  if (user.role !== "admin" && data.anggota.id !== user.id) throw new HttpError(403, "Bukan peminjaman Anda");
  res.json({ success: true, data });
}

export async function createPeminjaman(req: Request, res: Response) {
  const user = getUser(req);
  const input = peminjamanSchema.parse(req.body);
  // Anggota biasa hanya boleh meminjam atas namanya sendiri.
  const anggotaId = user.role === "admin" ? input.anggotaId ?? user.id : user.id;

  const data = await AppDataSource.transaction(async (manager) => {
    if (!(await manager.findOneBy(Anggota, { id: anggotaId }))) throw new HttpError(404, "Anggota tidak ditemukan");
    if (!(await manager.findOneBy(Buku, { id: input.bukuId }))) throw new HttpError(404, "Buku tidak ditemukan");

    // Pengurangan stok atomik: hanya berhasil jika stok masih > 0.
    const hasil = await manager
      .createQueryBuilder()
      .update(Buku)
      .set({ stok: () => "stok - 1" })
      .where("id = :id AND stok > 0", { id: input.bukuId })
      .execute();
    if (!hasil.affected) throw new HttpError(400, "Stok buku habis, tidak dapat dipinjam");

    const baru = await manager.save(
      manager.create(Peminjaman, {
        anggota: { id: anggotaId },
        buku: { id: input.bukuId },
        tanggalPinjam: input.tanggalPinjam ?? hariIni(),
        status: "dipinjam",
      }),
    );
    return manager.findOneByOrFail(Peminjaman, { id: baru.id });
  });
  res.status(201).json({ success: true, message: "Peminjaman berhasil dicatat", data });
}

export async function kembalikanPeminjaman(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const { tanggalKembali } = pengembalianSchema.parse(req.body ?? {});
  const user = getUser(req);

  const data = await AppDataSource.transaction(async (manager) => {
    const pinjam = await manager.findOneBy(Peminjaman, { id });
    if (!pinjam) throw new HttpError(404, "Peminjaman tidak ditemukan");
    if (user.role !== "admin" && pinjam.anggota.id !== user.id) throw new HttpError(403, "Bukan peminjaman Anda");

    // Update bersyarat: peminjaman yang sudah dikembalikan tidak menaikkan stok dua kali.
    const hasil = await manager.update(
      Peminjaman,
      { id, status: "dipinjam" },
      { status: "dikembalikan", tanggalKembali: tanggalKembali ?? hariIni() },
    );
    if (!hasil.affected) throw new HttpError(400, "Peminjaman ini sudah dikembalikan");

    await manager.increment(Buku, { id: pinjam.buku.id }, "stok", 1);
    return manager.findOneByOrFail(Peminjaman, { id });
  });
  res.json({ success: true, message: "Buku berhasil dikembalikan", data });
}

export async function deletePeminjaman(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  await AppDataSource.transaction(async (manager) => {
    const pinjam = await manager.findOneBy(Peminjaman, { id });
    if (!pinjam) throw new HttpError(404, "Peminjaman tidak ditemukan");
    // Jika masih dipinjam saat dihapus, stok dikembalikan.
    if (pinjam.status === "dipinjam") await manager.increment(Buku, { id: pinjam.buku.id }, "stok", 1);
    await manager.delete(Peminjaman, { id });
  });
  res.json({ success: true, message: "Data peminjaman berhasil dihapus" });
}
