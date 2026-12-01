import { Role } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateRoleDto {
  /** @example ADMIN */
  @IsEnum(Role, { message: 'role нь ADMIN эсвэл USER байх ёстой' })
  role: Role;
}
