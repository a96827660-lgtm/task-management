import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { AuthRequest } from '../common/auth-user';
import { IS_PUBLIC_KEY } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

/** Бүх endpoint-д глобал ажиллана; @Public() endpoint-ийг алгасна. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const header = request.headers.authorization;
    const [type, bearer] = typeof header === 'string' ? header.split(' ') : [];
    // Эхлээд Bearer header (Swagger), байхгүй бол HttpOnly cookie
    const token =
      type === 'Bearer' && bearer ? bearer : this.readCookie(request.headers.cookie, 'accessToken');
    if (!token) {
      throw new UnauthorizedException('Token шаардлагатай');
    }

    let userId: number;
    try {
      // signature болон expiration-ийг шалгана
      const payload = await this.jwt.verifyAsync<{ sub: number }>(token);
      userId = payload.sub;
    } catch {
      throw new UnauthorizedException('Token хүчингүй эсвэл хугацаа дууссан');
    }

    // Эрх өөрчлөгдсөн/хэрэглэгч устсан тохиолдолд шууд хүчинтэй болгохын тулд DB-ээс уншина
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) throw new UnauthorizedException('Хэрэглэгч олдсонгүй');

    request.user = user;
    return true;
  }

  private readCookie(cookieHeader: string | undefined, name: string): string | undefined {
    if (!cookieHeader) return undefined;
    for (const part of cookieHeader.split(';')) {
      const [key, ...rest] = part.trim().split('=');
      if (key === name) return decodeURIComponent(rest.join('='));
    }
    return undefined;
  }
}