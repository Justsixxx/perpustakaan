import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/error-handler";
import { logger } from "./middleware/logger";
import { api } from "./routes";

export const app = express();

app.use(cors()); // izinkan frontend (localhost:5173) dan WebView Capacitor
app.use(express.json({ limit: "2mb" })); // foto sampul dikirim sebagai data URL kecil
app.use(logger);

app.get("/api/health", (_req, res) => res.json({ success: true, message: "API berjalan" }));
app.use("/api", api);

app.use(notFound);
app.use(errorHandler);
