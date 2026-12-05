import { HttpError } from '../utils/http-error.js';

function requiredText(value, fieldName, maxLength = 80) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' es obligatorio.`);
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    throw new HttpError(
      422,
      'VALIDATION_ERROR',
      `El campo '${fieldName}' no puede superar ${maxLength} caracteres.`,
    );
  }

  return normalized;
}

function validColor(value) {
  const color = typeof value === 'string' && value.trim() !== '' ? value.trim() : '#7C3AED';
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El campo 'color' debe ser un hexadecimal válido (#RRGGBB).");
  }
  return color;
}

function validCredits(value) {
  if (value === undefined || value === null || value === '') {
    return 3;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 20) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El campo 'creditos' debe ser un entero entre 1 y 20.");
  }
  return parsed;
}

export function validateSubjectId(id) {
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId < 1) {
    throw new HttpError(400, 'INVALID_ID', 'El identificador no es válido.');
  }
  return parsedId;
}

export function validateSubjectListQuery(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 20);

  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El parámetro 'page' debe ser un entero mayor o igual a 1.");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El parámetro 'limit' debe ser un entero entre 1 y 100.");
  }

  const search = typeof query.search === 'string' ? query.search.trim() : '';

  return {
    page,
    limit,
    search,
    sort: query.sort,
    order: query.order,
  };
}

export function validateCreateSubject(body = {}) {
  return {
    usuarioId: Number.isInteger(Number(body.usuarioId)) && Number(body.usuarioId) > 0 ? Number(body.usuarioId) : 1,
    nombre: requiredText(body.nombre, 'nombre', 80),
    codigo: requiredText(body.codigo, 'codigo', 20),
    color: validColor(body.color),
    creditos: validCredits(body.creditos),
    activa: body.activa === undefined ? true : Boolean(body.activa),
  };
}

export function validatePatchSubject(body = {}) {
  const payload = {};

  if (body.nombre !== undefined) payload.nombre = requiredText(body.nombre, 'nombre', 80);
  if (body.codigo !== undefined) payload.codigo = requiredText(body.codigo, 'codigo', 20);
  if (body.color !== undefined) payload.color = validColor(body.color);
  if (body.creditos !== undefined) payload.creditos = validCredits(body.creditos);
  if (body.activa !== undefined) payload.activa = Boolean(body.activa);

  if (Object.keys(payload).length === 0) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Debe enviar al menos un campo para actualizar.');
  }

  return payload;
}
