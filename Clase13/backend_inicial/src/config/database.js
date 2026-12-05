import mysql from 'mysql2/promise';

import { env } from './env.js';

export const requiredTables = Object.freeze([
  'ciudades',
  'clientes',
  'oficinas',
  'proyectos',
]);

export const pool = mysql.createPool({
  host: env.database.host,
  port: env.database.port,
  database: env.database.name,
  user: env.database.user,
  password: env.database.password,
  waitForConnections: true,
  connectionLimit: env.database.connectionLimit,
  queueLimit: 0,
  charset: 'utf8mb4',
});

export async function checkDatabaseConnection() {
  const connection = await pool.getConnection();

  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

export async function findMissingTables() {
  const placeholders = requiredTables.map(() => '?').join(', ');
  const [rows] = await pool.execute(
    `SELECT TABLE_NAME
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME IN (${placeholders})`,
    [...requiredTables],
  );
  const existingTables = new Set(
    rows.map((row) => row.TABLE_NAME.toLowerCase()),
  );

  return requiredTables.filter((table) => !existingTables.has(table));
}
