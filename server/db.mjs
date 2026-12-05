import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = process.env.CYBERZI_DB_PATH || path.resolve(__dirname, 'data', 'cyberzi.db');

export function openDatabase(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      user_id TEXT PRIMARY KEY,
      progress_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS opzero_sessions (
      code TEXT PRIMARY KEY,
      case_title TEXT NOT NULL,
      status TEXT NOT NULL,
      outcome_revealed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS opzero_participants (
      id TEXT PRIMARY KEY,
      session_code TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      answers_json TEXT NOT NULL,
      consequences_json TEXT NOT NULL,
      case_state_json TEXT NOT NULL,
      evaluation_json TEXT,
      joined_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (session_code) REFERENCES opzero_sessions(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS radar_cache (
      cache_key TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL,
      fetched_at INTEGER NOT NULL,
      status TEXT NOT NULL
    );
  `);
  return db;
}
