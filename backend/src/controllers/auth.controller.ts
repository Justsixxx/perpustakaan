import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { anggotaRepository } from "../data-source";
import { Anggota } from "../entities/Anggota";
import { getUser } from "../middleware/auth";
import { loginSchema, registerSchema } from "../schemas";
import { HttpError } from "../utils/HttpError";

export const tanpaPassword = (a: Anggota) => ({
  id: a.id,
  nama: a.nama,
  email: a.email,
  role: a.role,
});

export async function register(req: Request, res: Response) {
  const { nama, email, password } = registerSchema.parse(req.body);
  const repo = anggotaRepository();
  if (await repo.findOneBy({ email })) throw new HttpError(409, "Email sudah terdaftar");

  const hash = await bcrypt.hash(password, 10);
  const baru = await repo.save(repo.create({ nama, email, password: hash, role: "anggota" }));
  res.status(201).json({ success: true, message: "Registrasi berhasil", data: tanpaPassword(baru) });
}

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);
  // Query builder memakai parameter (:email) sehingga aman dari SQL Injection.
  const anggota = await anggotaRepository()
    .createQueryBuilder("a")
    .addSelect("a.password")
    .where("a.email = :email", { email })
    .getOne();

  const cocok = anggota ? await bcrypt.compare(password, anggota.password) : false;
  if (!anggota || !cocok) throw new HttpError(401, "Email atau password salah");

  const token = jwt.sign({ id: anggota.id, email: anggota.email, role: anggota.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
  res.json({ success: true, message: "Login berhasil", data: { token, anggota: tanpaPassword(anggota) } });
}

export async function me(req: Request, res: Response) {
  const anggota = await anggotaRepository().findOneBy({ id: getUser(req).id });
  if (!anggota) throw new HttpError(404, "Pengguna tidak ditemukan");
  res.json({ success: true, data: tanpaPassword(anggota) });
}
