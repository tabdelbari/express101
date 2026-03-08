import { Task } from '../models/task.model';
import { CreateTaskDto, UpdateTaskDto } from '../schemas/task.schema';

// In-memory store — will be replaced by a real DB in a later step
const store = new Map<number, Task>();
let nextId = 1;

export const taskRepository = {
  findAll(): Task[] {
    return Array.from(store.values());
  },

  findById(id: number): Task | undefined {
    return store.get(id);
  },

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: nextId++,
      title: dto.title,
      description: dto.description,
      status: dto.status ?? 'todo',
      createdAt: new Date(),
    };
    store.set(task.id, task);
    return task;
  },

  update(id: number, dto: UpdateTaskDto): Task | undefined {
    const task = store.get(id);
    if (!task) return undefined;
    const updated = { ...task, ...dto };
    store.set(id, updated);
    return updated;
  },

  delete(id: number): boolean {
    return store.delete(id);
  },

  // Exposed for test teardown only
  _clear(): void {
    store.clear();
    nextId = 1;
  },
};
