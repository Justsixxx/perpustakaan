import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "./config";
import { Anggota } from "./entities/Anggota";
import { Buku } from "./entities/Buku";
import { Peminjaman } from "./entities/Peminjaman";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: config.db.host,
  port: config.db.port,
  username: config.db.user,
  password: config.db.password,
  database: config.db.name,
  // synchronize membuat/menyesuaikan tabel otomatis: nyaman untuk tugas, tidak untuk produksi.
  synchronize: true,
  entities: [Buku, Anggota, Peminjaman],
});

export const bukuRepository = () => AppDataSource.getRepository(Buku);
export const anggotaRepository = () => AppDataSource.getRepository(Anggota);
export const peminjamanRepository = () => AppDataSource.getRepository(Peminjaman);
