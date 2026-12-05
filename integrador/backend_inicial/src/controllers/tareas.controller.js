import * as taskService from '../services/tareas.service.js';
import { sendNoContent, sendSuccess } from '../utils/api-response.js';
import {
  validateCreateTask,
  validatePatchTask,
  validateTaskId,
  validateTaskListQuery,
} from '../validators/tareas.validator.js';

export async function listTasks(request, response, next) {
  try {
    const filters = validateTaskListQuery(request.query);
    const result = await taskService.listTasks(filters);
    return sendSuccess(response, result.data, 200, result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getTask(request, response, next) {
  try {
    const id = validateTaskId(request.params.id);
    const task = await taskService.getTaskById(id);
    return sendSuccess(response, task);
  } catch (error) {
    return next(error);
  }
}

export async function createTask(request, response, next) {
  try {
    const payload = validateCreateTask(request.body);
    const task = await taskService.createTask(payload);
    return sendSuccess(response, task, 201);
  } catch (error) {
    return next(error);
  }
}

export async function replaceTask(request, response, next) {
  try {
    const id = validateTaskId(request.params.id);
    const payload = validateCreateTask(request.body);
    const task = await taskService.replaceTask(id, payload);
    return sendSuccess(response, task);
  } catch (error) {
    return next(error);
  }
}

export async function updateTask(request, response, next) {
  try {
    const id = validateTaskId(request.params.id);
    const payload = validatePatchTask(request.body);
    const task = await taskService.updateTask(id, payload);
    return sendSuccess(response, task);
  } catch (error) {
    return next(error);
  }
}

export async function deleteTask(request, response, next) {
  try {
    const id = validateTaskId(request.params.id);
    await taskService.deleteTask(id);
    return sendNoContent(response);
  } catch (error) {
    return next(error);
  }
}
