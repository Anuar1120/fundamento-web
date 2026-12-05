import * as subjectRepository from '../repositories/materias.repository.js';
import { HttpError } from '../utils/http-error.js';

export async function listSubjects(filters) {
  const { subjects, total } = await subjectRepository.findAll(filters);

  return {
    data: subjects,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      pages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getSubjectById(id) {
  const subject = await subjectRepository.findById(id);

  if (!subject) {
    throw new HttpError(404, 'SUBJECT_NOT_FOUND', 'La materia no fue encontrada.');
  }

  return subject;
}

export async function createSubject(subject) {
  return subjectRepository.create(subject);
}

export async function replaceSubject(id, subject) {
  await getSubjectById(id);
  return subjectRepository.replace(id, subject);
}

export async function updateSubject(id, changes) {
  await getSubjectById(id);
  return subjectRepository.patch(id, changes);
}

export async function deleteSubject(id) {
  await getSubjectById(id);
  await subjectRepository.remove(id);
}
