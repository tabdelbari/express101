// src/app.ts
import express, { Application, Request, Response } from 'express';
import taskRoutes from './routes/task.routes';

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Task Manager API' });
});

app.use('/api/tasks', taskRoutes);

export default app;