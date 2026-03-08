// src/app.ts
import express, { Application, Request, Response } from 'express';
import taskRoutes from './routes/task.routes';
import { errorHandler } from './middleware/errorHandler';

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Task Manager API' });
});

app.use('/api/tasks', taskRoutes);

// Must be registered after all routes — Express identifies error middleware by its 4 arguments
app.use(errorHandler);

export default app;