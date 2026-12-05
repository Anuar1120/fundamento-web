import { Router } from 'express';

import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  replaceTask,
  updateTask,
} from '../controllers/tareas.controller.js';

const router = Router();

router.get('/', listTasks);
router.get('/:id', getTask);
router.post('/', createTask);
router.put('/:id', replaceTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
