import * as subjectService from '../services/materias.service.js';
import { sendNoContent, sendSuccess } from '../utils/api-response.js';
import {
  validateCreateSubject,
  validatePatchSubject,
  validateSubjectId,
  validateSubjectListQuery,
} from '../validators/materias.validator.js';

export async function listSubjects(request, response, next) {
  try {
    const filters = validateSubjectListQuery(request.query);
    const result = await subjectService.listSubjects(filters);
    return sendSuccess(response, result.data, 200, result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getSubject(request, response, next) {
  try {
    const id = validateSubjectId(request.params.id);
    const subject = await subjectService.getSubjectById(id);
    return sendSuccess(response, subject);
  } catch (error) {
    return next(error);
  }
}

export async function createSubject(request, response, next) {
  try {
    const payload = validateCreateSubject(request.body);
    const subject = await subjectService.createSubject(payload);
    return sendSuccess(response, subject, 201);
  } catch (error) {
    return next(error);
  }
}

export async function replaceSubject(request, response, next) {
  try {
    const id = validateSubjectId(request.params.id);
    const payload = validateCreateSubject(request.body);
    const subject = await subjectService.replaceSubject(id, payload);
    return sendSuccess(response, subject);
  } catch (error) {
    return next(error);
  }
}

export async function updateSubject(request, response, next) {
  try {
    const id = validateSubjectId(request.params.id);
    const payload = validatePatchSubject(request.body);
    const subject = await subjectService.updateSubject(id, payload);
    return sendSuccess(response, subject);
  } catch (error) {
    return next(error);
  }
}

export async function deleteSubject(request, response, next) {
  try {
    const id = validateSubjectId(request.params.id);
    await subjectService.deleteSubject(id);
    return sendNoContent(response);
  } catch (error) {
    return next(error);
  }
}
