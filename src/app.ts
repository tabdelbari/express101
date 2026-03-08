// src/app.ts
import express, { Application, Request, Response } from 'express';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes';
import taskRoutes from './routes/task.routes';
import { requestId } from './middleware/requestId';
import { errorHandler } from './middleware/errorHandler';

const app: Application = express();

// Request lifecycle middleware — order matters:
// 1. Assign a request ID before anything else so it can be logged
// 2. Log the request
// 3. Parse the body
app.use(requestId);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Task Manager API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Must be registered after all routes — Express identifies error middleware by its 4 arguments
app.use(errorHandler);

export default app;