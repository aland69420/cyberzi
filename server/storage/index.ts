import { SqliteOzStore, type OzStore } from './sqliteStore.js';
import { SupabaseOzStore } from './supabaseStore.js';
import { config } from '../config.js';

export type { OzStore };

let defaultStore: OzStore | null = null;

export function getStore(): OzStore {
  if (!defaultStore) {
    if (config.supabaseUrl && config.supabaseServiceRoleKey) {
      defaultStore = new SupabaseOzStore(config.supabaseUrl, config.supabaseServiceRoleKey);
    } else {
      const isReadOnlyEnv = Boolean(process.env.VERCEL);
      const dbPath = isReadOnlyEnv ? '/tmp/cyberzi.db' : config.sqliteDbPath;
      const sqlite = new SqliteOzStore(dbPath);
      sqlite.ensureDefaultSession();
      defaultStore = sqlite;
    }
  }
  return defaultStore;
}
