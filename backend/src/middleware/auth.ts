import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config";
import { HttpError } from "../utils/HttpError";

export interface AuthUser {
  id: number;
  email: string;
  role: "admin" | "anggota";
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new HttpError(401, "Token tidak ditemukan. Silakan login.");
  }
  try {
    const payload = jwt.verify(header.slice(7), config.jwtSecret) as JwtPayload & AuthUser;
    req.user = { id: payload.id, email: payload.email, role: payload.role };
  } catch {
    throw new HttpError(401, "Token tidak valid atau sudah kedaluwarsa.");
  }
  next();
}

export function adminOnly(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== "admin") {
    throw new HttpError(403, "Hanya admin yang boleh melakukan aksi ini.");
  }
  next();
}

export function getUser(req: Request): AuthUser {
  if (!req.user) throw new HttpError(401, "Silakan login.");
  return req.user;
}
