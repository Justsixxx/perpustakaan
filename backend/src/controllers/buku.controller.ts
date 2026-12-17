import { Request, Response } from "express";
import { ILike } from "typeorm";
import { bukuRepository } from "../data-source";
import { bukuSchema, bukuUpdateSchema, idSchema } from "../schemas";
import { HttpError } from "../utils/HttpError";

export async function listBuku(req: Request, res: Response) {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  // Escape karakter wildcard LIKE; nilainya tetap dikirim sebagai parameter terikat (bukan digabung ke SQL).
  const pola = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const data = await bukuRepository().find({
    where: q ? [{ judul: ILike(pola) }, { penulis: ILike(pola) }, { isbn: ILike(pola) }] : {},
    order: { id: "ASC" },
  });
  res.json({ success: true, data });
}

export async function getBuku(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const buku = await bukuRepository().findOneBy({ id });
  if (!buku) throw new HttpError(404, "Buku tidak ditemukan");
  res.json({ success: true, data: buku });
}

export async function createBuku(req: Request, res: Response) {
  const input = bukuSchema.parse(req.body);
  const repo = bukuRepository();
  const buku = await repo.save(repo.create({ ...input, sampul: input.sampul ?? null }));
  res.status(201).json({ success: true, message: "Buku berhasil ditambahkan", data: buku });
}

export async function updateBuku(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const input = bukuUpdateSchema.parse(req.body);
  const repo = bukuRepository();
  const buku = await repo.findOneBy({ id });
  if (!buku) throw new HttpError(404, "Buku tidak ditemukan");
  repo.merge(buku, input);
  res.json({ success: true, message: "Buku berhasil diubah", data: await repo.save(buku) });
}

export async function deleteBuku(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const hasil = await bukuRepository().delete({ id });
  if (!hasil.affected) throw new HttpError(404, "Buku tidak ditemukan");
  res.json({ success: true, message: "Buku berhasil dihapus" });
}
