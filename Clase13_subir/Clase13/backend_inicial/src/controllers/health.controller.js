import {
  checkDatabaseConnection,
  findMissingTables,
} from '../config/database.js';
import { env } from '../config/env.js';
import { sendSuccess } from '../utils/api-response.js';

export async function getHealth(_request, response, next) {
  try {
    await checkDatabaseConnection();
    const missingTables = await findMissingTables();

    return sendSuccess(response, {
      status: missingTables.length > 0 ? 'degraded' : 'ok',
      database: 'connected',
      databaseName: env.database.name,
      schema: missingTables.length > 0 ? 'incomplete' : 'ok',
      missingTables,
    });
  } catch (error) {
    return next(error);
  }
}
