import initSqlJs, { Database } from 'sql.js';
import * as fs from 'fs';
import * as path from 'path';
import { PATHS } from './config';

let dbInstance: Database | null = null;

export async function initDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  const schemaSql = fs.readFileSync(PATHS.schemaFile, 'utf8');
  db.run(schemaSql);

  dbInstance = db;
  persistDatabase();
  return db;
}

export function getDb(): Database {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

export function persistDatabase(): void {
  if (!dbInstance) return;
  const binaryArray = dbInstance.export();
  const buffer = Buffer.from(binaryArray);

  fs.mkdirSync(path.dirname(PATHS.dbFile), { recursive: true });
  fs.writeFileSync(PATHS.dbFile, buffer);

  fs.mkdirSync(path.dirname(PATHS.olapDbFile), { recursive: true });
  fs.writeFileSync(PATHS.olapDbFile, buffer);
}

export function queryAll<T = Record<string, any>>(
  sql: string,
  params?: any[] | Record<string, any>
): T[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  if (params) {
    stmt.bind(params);
  }
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export function queryOne<T = Record<string, any>>(
  sql: string,
  params?: any[] | Record<string, any>
): T | null {
  const rows = queryAll<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function executeSql(
  sql: string,
  params?: any[] | Record<string, any>,
  shouldPersist = false
): void {
  const db = getDb();
  db.run(sql, params);
  if (shouldPersist) {
    persistDatabase();
  }
}
