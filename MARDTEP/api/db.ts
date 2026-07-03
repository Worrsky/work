import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath, URL } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface DbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

const baseConfig: Omit<DbConfig, 'database'> = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

const authDbName = process.env.DB_NAME_AUTH || 'yumanus';
const bizDbName = process.env.DB_NAME_BIZ || 'yumanus_biz';

let authPool: mysql.Pool;
let bizPool: mysql.Pool;

async function createDatabaseIfNotExists(dbName: string): Promise<void> {
  const tempConn = await mysql.createConnection({ ...baseConfig, database: 'mysql' });
  try {
    await tempConn.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`[DB] Database '${dbName}' created or already exists`);
  } finally {
    await tempConn.end();
  }
}

async function initPools(): Promise<void> {
  await createDatabaseIfNotExists(authDbName);
  await createDatabaseIfNotExists(bizDbName);
  
  authPool = mysql.createPool({
    ...baseConfig,
    database: authDbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
  });
  
  bizPool = mysql.createPool({
    ...baseConfig,
    database: bizDbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
  });
}

export const pools = {
  get auth() { return authPool; },
  get biz() { return bizPool; },
};

export async function testConnection(): Promise<boolean> {
  await initPools();
  
  let success = true;
  
  try {
    const authConn = await authPool.getConnection();
    await authConn.ping();
    authConn.release();
    console.log('[DB] Auth DB connection established successfully');
  } catch (err) {
    console.error('[DB] Auth DB connection failed:', err);
    success = false;
  }
  
  try {
    const bizConn = await bizPool.getConnection();
    await bizConn.ping();
    bizConn.release();
    console.log('[DB] Biz DB connection established successfully');
  } catch (err) {
    console.error('[DB] Biz DB connection failed:', err);
    success = false;
  }
  
  return success;
}

export async function initDatabase(): Promise<void> {
  const sqlPath = join(__dirname, 'sql', 'init.sql');
  const sqlContent = fs.readFileSync(sqlPath, 'utf-8');
  
  const queries = sqlContent.split(';').filter(q => q.trim());
  
  let currentPool = authPool;
  for (const query of queries) {
    const trimmed = query.trim();
    if (trimmed.startsWith('USE `yumanus_biz`')) {
      currentPool = bizPool;
    } else if (trimmed.startsWith('USE `yumanus`')) {
      currentPool = authPool;
    } else {
      try {
        await currentPool.execute(trimmed);
      } catch (err) {
        console.error('[DB] Execute query failed:', err);
      }
    }
  }
  
  console.log('[DB] Database initialized successfully');
}

export default authPool;
