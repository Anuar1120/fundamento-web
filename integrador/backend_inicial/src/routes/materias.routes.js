import { Router } from 'express';

import {
  createSubject,
  deleteSubject,
  getSubject,
  listSubjects,
  replaceSubject,
  updateSubject,
} from '../controllers/materias.controller.js';

const router = Router();

router.get('/', listSubjects);
router.get('/:id', getSubject);
router.post('/', createSubject);
router.put('/:id', replaceSubject);
router.patch('/:id', updateSubject);
router.delete('/:id', deleteSubject);

export default router;
