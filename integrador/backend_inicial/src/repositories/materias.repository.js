import { pool } from '../config/database.js';

const sortableColumns = Object.freeze({
  id: 'm.id',
  nombre: 'm.nombre',
  codigo: 'm.codigo',
  creditos: 'm.creditos',
});

function mapSubject(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    usuarioId: row.usuario_id,
    nombre: row.nombre,
    codigo: row.codigo,
    color: row.color,
    creditos: row.creditos,
    activa: Boolean(row.activa),
  };
}

function normalizeSort(sort, order) {
  const column = sortableColumns[sort] || sortableColumns.id;
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `${column} ${direction}`;
}

export async function findAll(filters) {
  const conditions = [];
  const parameters = [];

  if (filters.search) {
    conditions.push('(m.nombre LIKE ? OR m.codigo LIKE ?)');
    parameters.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM materias AS m ${whereClause}`,
    parameters,
  );
  const offset = (filters.page - 1) * filters.limit;
  const orderBy = normalizeSort(filters.sort, filters.order);
  const [rows] = await pool.execute(
    `SELECT m.id, m.usuario_id, m.nombre, m.codigo, m.color, m.creditos, m.activa
     FROM materias AS m
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...parameters, filters.limit, offset],
  );

  return {
    subjects: rows.map(mapSubject),
    total: countRows[0].total,
  };
}

export async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT id, usuario_id, nombre, codigo, color, creditos, activa
     FROM materias
     WHERE id = ?
     LIMIT 1`,
    [id],
  );

  return mapSubject(rows[0]);
}

export async function create({ usuarioId, nombre, codigo, color, creditos, activa }) {
  const [result] = await pool.execute(
    'INSERT INTO materias (usuario_id, nombre, codigo, color, creditos, activa) VALUES (?, ?, ?, ?, ?, ?)',
    [usuarioId, nombre, codigo, color, creditos, activa ? 1 : 0],
  );

  return findById(result.insertId);
}

export async function replace(id, { usuarioId, nombre, codigo, color, creditos, activa }) {
  await pool.execute(
    'UPDATE materias SET usuario_id = ?, nombre = ?, codigo = ?, color = ?, creditos = ?, activa = ? WHERE id = ?',
    [usuarioId, nombre, codigo, color, creditos, activa ? 1 : 0, id],
  );

  return findById(id);
}

export async function patch(id, changes) {
  const fields = [];
  const parameters = [];

  if (changes.nombre !== undefined) {
    fields.push('nombre = ?');
    parameters.push(changes.nombre);
  }

  if (changes.codigo !== undefined) {
    fields.push('codigo = ?');
    parameters.push(changes.codigo);
  }

  if (changes.color !== undefined) {
    fields.push('color = ?');
    parameters.push(changes.color);
  }

  if (changes.creditos !== undefined) {
    fields.push('creditos = ?');
    parameters.push(changes.creditos);
  }

  if (changes.activa !== undefined) {
    fields.push('activa = ?');
    parameters.push(changes.activa ? 1 : 0);
  }

  parameters.push(id);
  await pool.execute(
    `UPDATE materias SET ${fields.join(', ')} WHERE id = ?`,
    parameters,
  );

  return findById(id);
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM materias WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
