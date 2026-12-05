import { pool } from '../config/database.js';

function formatDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function mapTask(row) {
  if (!row) return null;

  return {
    id: row.id,
    materiaId: row.materia_id,
    titulo: row.titulo,
    descripcion: row.descripcion,
    fechaEntrega: formatDate(row.fecha_entrega),
    prioridad: row.prioridad,
    cargaEstimada: row.carga_estimada === null ? null : Number(row.carga_estimada),
    estado: row.estado,
    materia: {
      id: row.materia_id,
      nombre: row.materia_nombre,
      codigo: row.materia_codigo,
      color: row.materia_color,
    },
  };
}

function baseSelect() {
  return `SELECT t.id,
                 t.materia_id,
                 t.titulo,
                 t.descripcion,
                 t.fecha_entrega,
                 t.prioridad,
                 t.carga_estimada,
                 t.estado,
                 m.nombre AS materia_nombre,
                 m.codigo AS materia_codigo,
                 m.color AS materia_color
          FROM tareas AS t
          INNER JOIN materias AS m ON m.id = t.materia_id`;
}

export async function findAll(filters) {
  const conditions = [];
  const parameters = [];

  if (filters.search) {
    conditions.push('(t.titulo LIKE ? OR m.nombre LIKE ?)');
    parameters.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  if (filters.estado) {
    conditions.push('t.estado = ?');
    parameters.push(filters.estado);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM tareas AS t
     INNER JOIN materias AS m ON m.id = t.materia_id
     ${whereClause}`,
    parameters,
  );

  const offset = (filters.page - 1) * filters.limit;
  const orderBy = filters.sort === 'fecha' ? 't.fecha_entrega ASC, t.id ASC' : 't.id ASC';

  const [rows] = await pool.execute(
    `${baseSelect()} ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...parameters, filters.limit, offset],
  );

  return {
    tasks: rows.map(mapTask),
    total: countRows[0].total,
  };
}

export async function findById(id) {
  const [rows] = await pool.execute(`${baseSelect()} WHERE t.id = ? LIMIT 1`, [id]);
  return mapTask(rows[0]);
}

export async function create(task) {
  const [result] = await pool.execute(
    `INSERT INTO tareas (materia_id, titulo, descripcion, fecha_entrega, prioridad, carga_estimada, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      task.materiaId,
      task.titulo,
      task.descripcion ?? null,
      task.fechaEntrega,
      task.prioridad,
      task.cargaEstimada ?? null,
      task.estado,
    ],
  );
  return findById(result.insertId);
}

export async function replace(id, task) {
  await pool.execute(
    `UPDATE tareas
     SET materia_id = ?, titulo = ?, descripcion = ?, fecha_entrega = ?, prioridad = ?, carga_estimada = ?, estado = ?
     WHERE id = ?`,
    [
      task.materiaId,
      task.titulo,
      task.descripcion ?? null,
      task.fechaEntrega,
      task.prioridad,
      task.cargaEstimada ?? null,
      task.estado,
      id,
    ],
  );
  return findById(id);
}

export async function patch(id, changes) {
  const fields = [];
  const parameters = [];
  const map = {
    materiaId: 'materia_id',
    titulo: 'titulo',
    descripcion: 'descripcion',
    fechaEntrega: 'fecha_entrega',
    prioridad: 'prioridad',
    cargaEstimada: 'carga_estimada',
    estado: 'estado',
  };

  for (const [key, column] of Object.entries(map)) {
    if (changes[key] !== undefined) {
      fields.push(`${column} = ?`);
      parameters.push(changes[key]);
    }
  }

  parameters.push(id);
  await pool.execute(`UPDATE tareas SET ${fields.join(', ')} WHERE id = ?`, parameters);
  return findById(id);
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM tareas WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
