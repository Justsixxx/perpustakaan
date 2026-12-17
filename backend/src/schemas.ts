import { z } from "zod";

const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD");

export const idSchema = z.object({ id: z.coerce.number().int().positive() });

export const bukuSchema = z.object({
  judul: z.string().trim().min(1, "Judul wajib diisi").max(200),
  penulis: z.string().trim().min(1, "Penulis wajib diisi").max(150),
  isbn: z.string().trim().min(5, "ISBN minimal 5 karakter").max(20),
  stok: z.coerce.number().int("Stok harus bilangan bulat").min(0, "Stok tidak boleh negatif"),
  sampul: z.string().max(1_500_000, "Gambar sampul terlalu besar").nullable().optional(),
});
export const bukuUpdateSchema = bukuSchema.partial();

export const registerSchema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(120),
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(72),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const anggotaCreateSchema = registerSchema.extend({
  role: z.enum(["admin", "anggota"]).default("anggota"),
});
export const anggotaUpdateSchema = z.object({
  nama: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().toLowerCase().email("Email tidak valid").optional(),
  password: z.string().min(6, "Password minimal 6 karakter").max(72).optional(),
  role: z.enum(["admin", "anggota"]).optional(),
});

export const peminjamanSchema = z.object({
  anggotaId: z.coerce.number().int().positive().optional(),
  bukuId: z.coerce.number().int().positive("bukuId wajib diisi"),
  tanggalPinjam: tanggal.optional(),
});
export const pengembalianSchema = z.object({ tanggalKembali: tanggal.optional() });
