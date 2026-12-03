import crypto from 'node:crypto';
import path from 'node:path';

const ephemeralSecret = crypto.randomBytes(32).toString('hex');

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || (process.env.VERCEL ? 'production' : 'development'),
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
  facilitatorPasscode: process.env.FACILITATOR_PASSCODE || 'CYBERZI-ADMIN-2026',
  usingDefaultPasscode: !process.env.FACILITATOR_PASSCODE,
  sessionSecret: process.env.SESSION_SECRET || ephemeralSecret,
  usingEphemeralSecret: !process.env.SESSION_SECRET,
  sqliteDbPath: path.resolve(process.env.SQLITE_DB_PATH || './data/cyberzi.db'),
  nvdApiKey: process.env.NVD_API_KEY || '',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  sessionTtlHours: Number(process.env.OZ_SESSION_TTL_HOURS || 24),
};
