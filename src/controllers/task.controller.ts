import { Request, Response } from 'express';
import { taskRepository } from '../repositories/task.repository';
import { CreateTaskDto, UpdateTaskDto } from '../models/task.model';

export const getTasks = (req: Request, res: Response): void => {
  res.json(taskRepository.findAll());
};

export const getTaskById = (req: Request, res: Response): void => {
  const task = taskRepository.findById(Number(req.params.id));
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
};

export const createTask = (req: Request, res: Response): void => {
  const { title, description, status } = req.body as CreateTaskDto;
  if (!title || !description) {
    res.status(400).json({ message: 'title and description are required' });
    return;
  }
  const task = taskRepository.create({ title, description, status });
  res.status(201).json(task);
};

export const updateTask = (req: Request, res: Response): void => {
  const task = taskRepository.update(Number(req.params.id), req.body as UpdateTaskDto);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
};

export const deleteTask = (req: Request, res: Response): void => {
  const deleted = taskRepository.delete(Number(req.params.id));
  if (!deleted) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.sendStatus(204);
};
