// server.js – pagrindinis serverio failas
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import positioningRoutes from "./src/routes/positioningRoutes.js";
import ragAskRoutes from "./src/routes/ragAsk.js";
import submitRoutes from "./src/routes/submitRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Frontend statiniai failai
app.use(express.static(path.join(__dirname, "public")));
app.use('/styles', express.static(path.join(__dirname, 'public/styles')));
app.use('/scripts', express.static(path.join(__dirname, 'public/scripts')));

// API maršrutai
app.use("/api", positioningRoutes);
app.use("/api", ragAskRoutes);
app.use("/api", submitRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});