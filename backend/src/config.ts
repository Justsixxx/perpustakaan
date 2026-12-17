import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT ?? 3000),
  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? "postgres",
    password: process.env.DB_PASSWORD ?? "postgres",
    name: process.env.DB_NAME ?? "perpustakaan",
  },
  jwtSecret: process.env.JWT_SECRET ?? "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  admin: {
    nama: process.env.ADMIN_NAMA ?? "Administrator",
    email: process.env.ADMIN_EMAIL ?? "admin@perpus.test",
    password: process.env.ADMIN_PASSWORD ?? "admin123",
  },
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET belum diatur. Salin .env.example menjadi .env.");
}
