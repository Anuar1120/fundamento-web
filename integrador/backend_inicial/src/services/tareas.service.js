import * as subjectRepository from '../repositories/materias.repository.js';
import * as taskRepository from '../repositories/tareas.repository.js';
import { HttpError } from '../utils/http-error.js';

async function ensureSubjectExists(materiaId) {
  if (!(await subjectRepository.findById(materiaId))) {
    throw new HttpError(422, 'SUBJECT_NOT_FOUND', 'La materia seleccionada no existe.');
  }
}

export async function listTasks(filters) {
  const { tasks, total } = await taskRepository.findAll(filters);
  return {
    data: tasks,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      pages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getTaskById(id) {
  const task = await taskRepository.findById(id);
  if (!task) {
    throw new HttpError(404, 'TASK_NOT_FOUND', 'La tarea no fue encontrada.');
  }
  return task;
}

export async function createTask(task) {
  await ensureSubjectExists(task.materiaId);
  return taskRepository.create(task);
}

export async function replaceTask(id, task) {
  await getTaskById(id);
  await ensureSubjectExists(task.materiaId);
  return taskRepository.replace(id, task);
}

export async function updateTask(id, changes) {
  await getTaskById(id);
  if (changes.materiaId !== undefined) {
    await ensureSubjectExists(changes.materiaId);
  }
  return taskRepository.patch(id, changes);
}

export async function deleteTask(id) {
  await getTaskById(id);
  await taskRepository.remove(id);
}
