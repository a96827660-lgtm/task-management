import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Role } from '@prisma/client';
import type { AuthRequest, AuthUser } from './auth-user';

export const IS_PUBLIC_KEY = 'isPublic';
/** JWT шаардахгүй (public) endpoint */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
/** Зөвхөн заасан эрхтэй хэрэглэгч хандана */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Одоогийн нэвтэрсэн хэрэглэгч (JWT-ээс) */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<AuthRequest>().user as AuthUser,
);
