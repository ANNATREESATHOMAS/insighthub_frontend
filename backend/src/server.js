import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import videosRouter from "./routes/videos.routes.js";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files statically (for local dev)
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "InSightHUB API", time: new Date().toISOString() });
});

// Videos API
app.use("/api/videos", videosRouter);

// Basic error handler
app.use((err, req, res, next) => {
    console.error("Error:", err);
    res.status(err.status || 500).json({
        error: err.message || "Internal server error",
    });
});

app.listen(PORT, () => {
    console.log(`InSightHUB backend listening on http://localhost:${PORT}`);
});
