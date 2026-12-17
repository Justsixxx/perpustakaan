import { NextFunction, Request, Response } from "express";

export function logger(req: Request, res: Response, next: NextFunction): void {
  const mulai = Date.now();
  res.on("finish", () => {
    const waktu = new Date().toISOString();
    console.log(`[${waktu}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - mulai} ms)`);
  });
  next();
}
