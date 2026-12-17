import "reflect-metadata";
import { app } from "./app";
import { config } from "./config";
import { AppDataSource } from "./data-source";
import { seedAwal } from "./seed";

async function main() {
  await AppDataSource.initialize();
  console.log("Database PostgreSQL terhubung");
  await seedAwal();
  app.listen(config.port, "0.0.0.0", () => {
    console.log(`API berjalan di http://localhost:${config.port}/api`);
  });
}

main().catch((err) => {
  console.error("Gagal menjalankan server:", err);
  process.exit(1);
});
