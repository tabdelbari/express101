import { Request, Response } from 'express';
import { taskRepository } from '../repositories/task.repository';
import { CreateTaskDto, UpdateTaskDto } from '../schemas/task.schema';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../errors/AppError';

export const getTasks = asyncHandler(async (_req: Request, res: Response) => {
  res.json(taskRepository.findAll());
});

export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const task = taskRepository.findById(Number(req.params.id));
  if (!task) throw new AppError(404, 'Task not found');
  res.json(task);
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const task = taskRepository.create(req.body as CreateTaskDto);
  res.status(201).json(task);
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = taskRepository.update(Number(req.params.id), req.body as UpdateTaskDto);
  if (!task) throw new AppError(404, 'Task not found');
  res.json(task);
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const deleted = taskRepository.delete(Number(req.params.id));
  if (!deleted) throw new AppError(404, 'Task not found');
  res.sendStatus(204);
});
