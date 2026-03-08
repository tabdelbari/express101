import { Request, Response } from 'express';
import { taskRepository } from '../repositories/task.repository';
import { CreateTaskDto, UpdateTaskDto } from '../schemas/task.schema';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../errors/AppError';

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskRepository.findAll(req.user!.sub);
  res.json(tasks);
});

export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskRepository.findById(Number(req.params.id), req.user!.sub);
  if (!task) throw new AppError(404, 'Task not found');
  res.json(task);
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskRepository.create(req.body as CreateTaskDto, req.user!.sub);
  res.status(201).json(task);
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const result = await taskRepository.update(
    Number(req.params.id),
    req.user!.sub,
    req.body as UpdateTaskDto,
  );
  if (result.count === 0) throw new AppError(404, 'Task not found');
  const task = await taskRepository.findById(Number(req.params.id), req.user!.sub);
  res.json(task);
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const result = await taskRepository.delete(Number(req.params.id), req.user!.sub);
  if (result.count === 0) throw new AppError(404, 'Task not found');
  res.sendStatus(204);
});
