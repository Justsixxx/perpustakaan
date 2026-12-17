import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/HttpError";

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new HttpError(404, `Rute ${req.method} ${req.originalUrl} tidak ditemukan`));
}

// Semua galat dikirim dalam satu envelope: { success: false, message, errors? }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Data tidak valid",
      errors: err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }
  if (err?.type === "entity.too.large") {
    res.status(413).json({ success: false, message: "Data terlalu besar" });
    return;
  }
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ success: false, message: "Body JSON tidak valid" });
    return;
  }
  // Kode galat PostgreSQL 23505 = pelanggaran unique (email/ISBN ganda)
  if (err?.code === "23505") {
    res.status(409).json({ success: false, message: "Data sudah ada (nilai unik duplikat)" });
    return;
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
}
