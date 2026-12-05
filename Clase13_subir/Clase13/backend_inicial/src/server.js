import app from './app.js';
import {
  checkDatabaseConnection,
  findMissingTables,
  pool,
} from './config/database.js';
import { env } from './config/env.js';

const httpServer = app.listen(env.port, async () => {
  const databaseName = env.database.name;

  console.log(`API de proyectos disponible en http://localhost:${env.port}`);

  try {
    await checkDatabaseConnection();
    console.log(`Conexión con la base ${databaseName} comprobada.`);

    const missingTables = await findMissingTables();

    if (missingTables.length > 0) {
      console.warn(
        `La base ${databaseName} no contiene las tablas: ${missingTables.join(', ')}.`,
      );
      console.warn(
        'Ejecute database/schema.sql o revise DB_NAME en el archivo .env.',
      );
    } else {
      console.log('Esquema de tablas comprobado.');
    }
  } catch (error) {
    console.error(
      `No fue posible conectar con la base ${databaseName}:`,
      error.message,
    );
  }
});

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`Cerrando la aplicación (${signal})...`);
  await new Promise((resolve, reject) => {
    httpServer.close((error) => (error ? reject(error) : resolve()));
  });
  await pool.end();
}

function handleSignal(signal) {
  void shutdown(signal).catch((error) => {
    console.error('Error durante el cierre:', error.message);
    process.exitCode = 1;
  });
}

process.once('SIGINT', () => handleSignal('SIGINT'));
process.once('SIGTERM', () => handleSignal('SIGTERM'));
