import { HttpError } from '../utils/http-error.js';

const PRIORITIES = new Set(['Alta', 'Media', 'Baja']);
const STATUSES = new Set(['Pendiente', 'En progreso', 'Completada']);

function positiveInteger(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' debe ser un entero positivo.`);
  }
  return parsed;
}

function requiredText(value, fieldName, max = 120) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' es obligatorio.`);
  }
  const normalized = value.trim();
  if (normalized.length > max) {
    throw new HttpError(422, 'VALIDATION_ERROR', `El campo '${fieldName}' no puede superar ${max} caracteres.`);
  }
  return normalized;
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El campo 'fechaEntrega' debe usar YYYY-MM-DD.");
  }
  return value.trim();
}

function validPriority(value, fallback = 'Alta') {
  const val = value === undefined ? fallback : String(value);
  if (!PRIORITIES.has(val)) {
    throw new HttpError(422, 'VALIDATION_ERROR', "La prioridad debe ser 'Alta', 'Media' o 'Baja'.");
  }
  return val;
}

function validStatus(value, fallback = 'Pendiente') {
  const val = value === undefined ? fallback : String(value);
  if (!STATUSES.has(val)) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El estado debe ser 'Pendiente', 'En progreso' o 'Completada'.");
  }
  return val;
}

function validLoad(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 999) {
    throw new HttpError(422, 'VALIDATION_ERROR', "El campo 'cargaEstimada' debe ser un número válido.");
  }
  return Math.round(parsed * 10) / 10;
}

export function validateTaskId(id) {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new HttpError(400, 'INVALID_ID', 'El identificador no es válido.');
  }
  return parsed;
}

export function validateTaskListQuery(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 20);
  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(422, 'VALIDATION_ERROR', "'page' debe ser mayor o igual a 1.");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new HttpError(422, 'VALIDATION_ERROR', "'limit' debe estar entre 1 y 100.");
  }
  return {
    page,
    limit,
    search: typeof query.search === 'string' ? query.search.trim() : '',
    estado: query.estado ? validStatus(query.estado) : undefined,
    sort: query.sort,
  };
}

export function validateCreateTask(body = {}) {
  return {
    materiaId: positiveInteger(body.materiaId, 'materiaId'),
    titulo: requiredText(body.titulo, 'titulo', 120),
    descripcion: typeof body.descripcion === 'string' && body.descripcion.trim() ? body.descripcion.trim().slice(0, 160) : null,
    fechaEntrega: validDate(body.fechaEntrega),
    prioridad: validPriority(body.prioridad, 'Alta'),
    cargaEstimada: validLoad(body.cargaEstimada),
    estado: validStatus(body.estado, 'Pendiente'),
  };
}

export function validatePatchTask(body = {}) {
  const payload = {};
  if (body.materiaId !== undefined) payload.materiaId = positiveInteger(body.materiaId, 'materiaId');
  if (body.titulo !== undefined) payload.titulo = requiredText(body.titulo, 'titulo', 120);
  if (body.descripcion !== undefined) payload.descripcion = body.descripcion ? String(body.descripcion).trim().slice(0, 160) : null;
  if (body.fechaEntrega !== undefined) payload.fechaEntrega = validDate(body.fechaEntrega);
  if (body.prioridad !== undefined) payload.prioridad = validPriority(body.prioridad);
  if (body.cargaEstimada !== undefined) payload.cargaEstimada = validLoad(body.cargaEstimada);
  if (body.estado !== undefined) payload.estado = validStatus(body.estado);

  if (Object.keys(payload).length === 0) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Debe enviar al menos un campo para actualizar.');
  }
  return payload;
}
