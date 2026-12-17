import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import { anggotaRepository } from "../data-source";
import { getUser } from "../middleware/auth";
import { anggotaCreateSchema, anggotaUpdateSchema, idSchema } from "../schemas";
import { HttpError } from "../utils/HttpError";
import { tanpaPassword } from "./auth.controller";

export async function listAnggota(_req: Request, res: Response) {
  const data = await anggotaRepository().find({ order: { id: "ASC" } });
  res.json({ success: true, data });
}

export async function getAnggota(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const anggota = await anggotaRepository().findOneBy({ id });
  if (!anggota) throw new HttpError(404, "Anggota tidak ditemukan");
  res.json({ success: true, data: anggota });
}

export async function createAnggota(req: Request, res: Response) {
  const input = anggotaCreateSchema.parse(req.body);
  const repo = anggotaRepository();
  if (await repo.findOneBy({ email: input.email })) throw new HttpError(409, "Email sudah terdaftar");
  const baru = await repo.save(repo.create({ ...input, password: await bcrypt.hash(input.password, 10) }));
  res.status(201).json({ success: true, message: "Anggota berhasil ditambahkan", data: tanpaPassword(baru) });
}

export async function updateAnggota(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  const input = anggotaUpdateSchema.parse(req.body);
  const repo = anggotaRepository();
  const anggota = await repo.findOneBy({ id });
  if (!anggota) throw new HttpError(404, "Anggota tidak ditemukan");

  if (input.email && input.email !== anggota.email && (await repo.findOneBy({ email: input.email }))) {
    throw new HttpError(409, "Email sudah dipakai anggota lain");
  }
  const { password, ...sisa } = input;
  repo.merge(anggota, sisa);
  if (password) anggota.password = await bcrypt.hash(password, 10);
  const tersimpan = await repo.save(anggota);
  res.json({ success: true, message: "Anggota berhasil diubah", data: tanpaPassword(tersimpan) });
}

export async function deleteAnggota(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params);
  if (id === getUser(req).id) throw new HttpError(400, "Tidak dapat menghapus akun sendiri");
  const hasil = await anggotaRepository().delete({ id });
  if (!hasil.affected) throw new HttpError(404, "Anggota tidak ditemukan");
  res.json({ success: true, message: "Anggota berhasil dihapus" });
}
