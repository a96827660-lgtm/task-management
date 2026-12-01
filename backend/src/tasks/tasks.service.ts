import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, Task, TaskStatus } from '@prisma/client';
import type { AuthUser } from '../common/auth-user';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, TaskQueryDto, UpdateTaskDto } from './dto/tasks.dto';

const taskInclude = {
  assignee: { select: { id: true, name: true } },
  creator: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Эрхийн шалгалт (resource-level authorization) ----

  /** ADMIN бүгдийг; USER өөрийн үүсгэсэн / хуваарилагдсаныг харна */
  private visibilityWhere(user: AuthUser): Prisma.TaskWhereInput {
    if (user.role === 'ADMIN') return {};
    return { OR: [{ createdBy: user.id }, { assignedTo: user.id }] };
  }

  private canView(user: AuthUser, task: Task) {
    return user.role === 'ADMIN' || task.createdBy === user.id || task.assignedTo === user.id;
  }

  private isOwnerOrAdmin(user: AuthUser, task: Task) {
    return user.role === 'ADMIN' || task.createdBy === user.id;
  }

  private async getOrThrow(id: number) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Даалгавар олдсонгүй');
    return task;
  }

  private async assertAssigneeExists(assignedTo: number | null | undefined) {
    if (assignedTo === null || assignedTo === undefined) return;
    const user = await this.prisma.user.findUnique({ where: { id: assignedTo }, select: { id: true } });
    if (!user) throw new BadRequestException('Хариуцагч бүртгэлгүй байна');
  }

  // ---- Үйлдлүүд ----

  async findAll(user: AuthUser, q: TaskQueryDto) {
    const where: Prisma.TaskWhereInput = {
      AND: [
        this.visibilityWhere(user),
        q.search ? { title: { contains: q.search } } : {},
        q.status ? { status: q.status } : {},
        q.priority ? { priority: q.priority } : {},
        q.assignedTo ? { assignedTo: q.assignedTo } : {},
      ],
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        include: taskInclude,
        orderBy: [{ [q.sortBy]: q.sortOrder } as Prisma.TaskOrderByWithRelationInput, { id: 'desc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return { items, total, page: q.page, limit: q.limit, totalPages: Math.ceil(total / q.limit) };
  }

  /** Dashboard статистик: DB-ээс тооцно. USER өөрт хамаарахыг, ADMIN нийтийг */
  async stats(user: AuthUser) {
    const base = this.visibilityWhere(user);
    const [total, todo, inProgress, done, overdue] = await this.prisma.$transaction([
      this.prisma.task.count({ where: base }),
      this.prisma.task.count({ where: { ...base, status: 'TODO' } }),
      this.prisma.task.count({ where: { ...base, status: 'IN_PROGRESS' } }),
      this.prisma.task.count({ where: { ...base, status: 'DONE' } }),
      this.prisma.task.count({
        where: { AND: [base, { status: { not: 'DONE' }, dueDate: { lt: new Date() } }] },
      }),
    ]);
    return { total, todo, inProgress, done, overdue };
  }

  async findOne(user: AuthUser, id: number) {
    const task = await this.getOrThrow(id);
    if (!this.canView(user, task)) throw new ForbiddenException('Энэ даалгаврыг харах эрхгүй');
    return this.prisma.task.findUniqueOrThrow({ where: { id }, include: taskInclude });
  }

  async create(user: AuthUser, dto: CreateTaskDto) {
    await this.assertAssigneeExists(dto.assignedTo);
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        priority: dto.priority, // undefined бол DB DEFAULT MEDIUM
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedTo: dto.assignedTo ?? null,
        createdBy: user.id, // body-оос бус JWT-ээс
        // status: DB DEFAULT TODO
      },
      include: taskInclude,
    });
  }

  async update(user: AuthUser, id: number, dto: UpdateTaskDto) {
    const task = await this.getOrThrow(id);
    if (!this.isOwnerOrAdmin(user, task)) {
      throw new ForbiddenException(
        'Зөвхөн үүсгэгч эсвэл ADMIN засна. Хариуцагч зөвхөн төлөв өөрчилнө',
      );
    }
    await this.assertAssigneeExists(dto.assignedTo);

    const data: Prisma.TaskUncheckedUpdateInput = {};
    if (dto.title !== undefined && dto.title !== null) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.priority !== undefined && dto.priority !== null) data.priority = dto.priority;
    if (dto.status !== undefined && dto.status !== null) data.status = dto.status;
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.assignedTo !== undefined) data.assignedTo = dto.assignedTo;

    return this.prisma.task.update({ where: { id }, data, include: taskInclude });
  }

  async updateStatus(user: AuthUser, id: number, status: TaskStatus) {
    const task = await this.getOrThrow(id);
    // Үүсгэгч, ADMIN, эсвэл хуваарилагдсан хариуцагч төлөв өөрчилнө
    if (!this.isOwnerOrAdmin(user, task) && task.assignedTo !== user.id) {
      throw new ForbiddenException('Энэ даалгаврын төлөвийг өөрчлөх эрхгүй');
    }
    return this.prisma.task.update({ where: { id }, data: { status }, include: taskInclude });
  }

  async remove(user: AuthUser, id: number) {
    const task = await this.getOrThrow(id);
    if (!this.isOwnerOrAdmin(user, task)) {
      throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN устгана');
    }
    await this.prisma.task.delete({ where: { id } });
  }
}
