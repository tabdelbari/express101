import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/task.controller';
import { validate } from '../middleware/validate';
import { createTaskSchema, updateTaskSchema } from '../schemas/task.schema';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// authenticate applied at router level — protects all task routes uniformly.
// Spring equivalent: httpSecurity.requestMatchers("/api/tasks/**").authenticated()
router.use(authenticate);

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', validate(createTaskSchema), createTask);
router.put('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);

export default router;
