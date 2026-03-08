import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'title is required').max(100),
    description: z.string().min(1, 'description is required').max(500),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().min(1).max(500).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
  }),
});

// Infer DTO types directly from schemas — single source of truth
export type CreateTaskDto = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>['body'];
