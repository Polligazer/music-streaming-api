import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const { Pool } = pg;
const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json());

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", db: "disconnected", message: err.message });
  }
});

app.listen(port, () => {
  console.log(`API running on port ${port}`);
});

const baseUrl = (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/$/, "");
const audio_url = row.audio_key ? `${baseUrl}/${row.audio_key}` : null;
const cover_url = row.cover_key ? `${baseUrl}/${row.cover_key}` : null;