import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Role } from '@prisma/client';
import type { AuthUser } from '../common/auth-user';
import { publicUserSelect } from '../common/selects';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({ select: publicUserSelect, orderBy: { id: 'asc' } });
  }

  /** Хариуцагч сонгох хязгаарлагдмал жагсаалт: зөвхөн нэр, ID */
  findAssignees() {
    return this.prisma.user.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number, current: AuthUser) {
    if (current.role !== 'ADMIN' && current.id !== id) {
      throw new ForbiddenException('Зөвхөн өөрийн мэдээллийг харах эрхтэй');
    }
    const user = await this.prisma.user.findUnique({ where: { id }, select: publicUserSelect });
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    return user;
  }

  async updateRole(id: number, role: Role, current: AuthUser) {
    if (id === current.id) {
      throw new BadRequestException('Өөрийн эрхийг өөрчлөх боломжгүй');
    }
    const exists = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Хэрэглэгч олдсонгүй');

    return this.prisma.user.update({ where: { id }, data: { role }, select: publicUserSelect });
  }
}
