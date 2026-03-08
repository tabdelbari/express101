export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: Date;
}

export type CreateTaskDto = Pick<Task, 'title' | 'description'> &
  Partial<Pick<Task, 'status'>>;

export type UpdateTaskDto = Partial<Pick<Task, 'title' | 'description' | 'status'>>;
