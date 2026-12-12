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

app.get("/tracks", async (req, res) => {
  try {
    const baseUrl = (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/$/, "");
    const { rows } = await pool.query(`
      SELECT
        t.id,
        t.title,
        t.duration_sec,
        t.audio_key,
        t.cover_key,
        t.play_count,
        ar.name AS artist_name,
        al.title AS album_title
      FROM tracks t
      JOIN artists ar ON ar.id = t.artist_id
      LEFT JOIN albums al ON al.id = t.album_id
      ORDER BY t.created_at DESC
    `);

    const tracks = rows.map((row) => ({
      id: row.id,
      title: row.title,
      duration_sec: row.duration_sec,
      artist_name: row.artist_name,
      album_title: row.album_title,
      play_count: row.play_count,
      audio_url: row.audio_key ? `${baseUrl}/${row.audio_key}` : null,
      cover_url: row.cover_key ? `${baseUrl}/${row.cover_key}` : null,
    }));

    res.status(200).json({ tracks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});