import { Router } from "express";
import * as anggota from "../controllers/anggota.controller";
import * as auth from "../controllers/auth.controller";
import * as buku from "../controllers/buku.controller";
import * as pinjam from "../controllers/peminjaman.controller";
import { adminOnly, authMiddleware } from "../middleware/auth";
import { asyncHandler as h } from "../utils/asyncHandler";

export const api = Router();

// Autentikasi
api.post("/auth/register", h(auth.register));
api.post("/auth/login", h(auth.login));
api.get("/auth/me", authMiddleware, h(auth.me));

// Buku: GET terbuka (katalog), tulis hanya admin
api.get("/buku", h(buku.listBuku));
api.get("/buku/:id", h(buku.getBuku));
api.post("/buku", authMiddleware, adminOnly, h(buku.createBuku));
api.put("/buku/:id", authMiddleware, adminOnly, h(buku.updateBuku));
api.delete("/buku/:id", authMiddleware, adminOnly, h(buku.deleteBuku));

// Anggota: seluruhnya admin
api.get("/anggota", authMiddleware, adminOnly, h(anggota.listAnggota));
api.get("/anggota/:id", authMiddleware, adminOnly, h(anggota.getAnggota));
api.post("/anggota", authMiddleware, adminOnly, h(anggota.createAnggota));
api.put("/anggota/:id", authMiddleware, adminOnly, h(anggota.updateAnggota));
api.delete("/anggota/:id", authMiddleware, adminOnly, h(anggota.deleteAnggota));

// Peminjaman: harus login; anggota hanya mengakses miliknya
api.get("/peminjaman", authMiddleware, h(pinjam.listPeminjaman));
api.get("/peminjaman/:id", authMiddleware, h(pinjam.getPeminjaman));
api.post("/peminjaman", authMiddleware, h(pinjam.createPeminjaman));
api.put("/peminjaman/:id", authMiddleware, h(pinjam.kembalikanPeminjaman));
api.delete("/peminjaman/:id", authMiddleware, adminOnly, h(pinjam.deletePeminjaman));
