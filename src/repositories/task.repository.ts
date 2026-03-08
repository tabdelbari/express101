import { prisma } from '../lib/prisma';
import { CreateTaskDto, UpdateTaskDto } from '../schemas/task.schema';

// Thin wrapper around Prisma — keeps the controller free of query details.
// Spring equivalent: a JpaRepository interface with custom query methods.
export const taskRepository = {
  findAll(userId: number) {
    return prisma.task.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  },

  findById(id: number, userId: number) {
    return prisma.task.findFirst({ where: { id, userId } });
  },

  create(dto: CreateTaskDto, userId: number) {
    return prisma.task.create({
      data: { title: dto.title, description: dto.description, status: dto.status, userId },
    });
  },

  update(id: number, userId: number, dto: UpdateTaskDto) {
    // updateMany with a compound where avoids a separate ownership check query
    return prisma.task.updateMany({ where: { id, userId }, data: dto });
  },

  delete(id: number, userId: number) {
    return prisma.task.deleteMany({ where: { id, userId } });
  },
};
