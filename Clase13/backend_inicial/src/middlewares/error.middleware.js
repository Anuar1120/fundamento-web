import { HttpError } from '../utils/http-error.js';

function getDatabaseErrorDetails(error) {
  switch (error.code) {
    case 'ER_NO_SUCH_TABLE': {
      const tableMatch = /Table '([^']+)' doesn't exist/i.exec(
        error.sqlMessage || error.message,
      );
      const table = tableMatch?.[1]?.split('.').pop();

      return {
        statusCode: 500,
        code: 'DATABASE_SCHEMA_ERROR',
        message: table
          ? `La tabla '${table}' no existe en la base de datos configurada. Revise DB_NAME en .env y ejecute database/schema.sql.`
          : 'Falta una tabla en la base de datos configurada. Revise DB_NAME en .env y ejecute database/schema.sql.',
      };
    }
    case 'ER_BAD_DB_ERROR':
      return {
        statusCode: 500,
        code: 'DATABASE_NOT_FOUND',
        message:
          'La base de datos configurada no existe. Revise DB_NAME en el archivo .env.',
      };
    case 'ER_ACCESS_DENIED_ERROR':
      return {
        statusCode: 503,
        code: 'DATABASE_ACCESS_DENIED',
        message:
          'No fue posible autenticarse con MySQL. Revise DB_USER y DB_PASSWORD en el archivo .env.',
      };
    case 'ECONNREFUSED':
    case 'ETIMEDOUT':
    case 'PROTOCOL_CONNECTION_LOST':
      return {
        statusCode: 503,
        code: 'DATABASE_UNAVAILABLE',
        message:
          'No fue posible conectar con MySQL. Compruebe que el servidor esté activo.',
      };
    default:
      return null;
  }
}

export function notFoundHandler(_request, _response, next) {
  next(new HttpError(404, 'ROUTE_NOT_FOUND', 'Ruta no encontrada.'));
}

export function errorHandler(error, request, response, _next) {
  if (response.headersSent) {
    return _next(error);
  }

  const isJsonSyntaxError =
    error instanceof SyntaxError && error.status === 400 && 'body' in error;

  if (isJsonSyntaxError) {
    return response.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'El cuerpo JSON enviado no es válido.',
      },
    });
  }

  const databaseError = getDatabaseErrorDetails(error);

  if (databaseError) {
    console.error(
      'Error de base de datos:',
      error.code,
      error.sqlMessage || error.message,
    );
    return response.status(databaseError.statusCode).json({
      success: false,
      error: {
        code: databaseError.code,
        message: databaseError.message,
      },
    });
  }

  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    const resource = request.originalUrl.split('/')[3];
    const codes = {
      ciudades: 'CITY_IN_USE',
      clientes: 'CLIENT_IN_USE',
      oficinas: 'OFFICE_IN_USE',
    };
    return response.status(409).json({
      success: false,
      error: {
        code: codes[resource] || 'RECORD_IN_USE',
        message: 'El registro no puede eliminarse porque tiene registros relacionados.',
      },
    });
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return response.status(422).json({
      success: false,
      error: {
        code: 'RELATED_RECORD_NOT_FOUND',
        message: 'Uno de los registros relacionados no existe.',
      },
    });
  }

  const statusCode = error.statusCode || 500;
  const code = error.code || 'INTERNAL_ERROR';
  const message =
    statusCode >= 500 ? 'Error interno del servidor.' : error.message;

  if (statusCode >= 500) {
    console.error('Error no controlado:', error.code, error.message);
  }

  return response.status(statusCode).json({
    success: false,
    error: { code, message },
  });
}
