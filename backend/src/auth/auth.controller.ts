import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import type { AuthUser } from '../common/auth-user';
import { CurrentUser, Public } from '../common/decorators';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

export const AUTH_COOKIE = 'accessToken';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Бүртгүүлэх (анхны эрх USER)' })
  @ApiResponse({ status: 201, description: 'Хэрэглэгч үүслээ (passwordHash буцаахгүй)' })
  @ApiResponse({ status: 400, description: 'Validation алдаа / нууц үг таарахгүй' })
  @ApiResponse({ status: 409, description: 'Email давхцсан' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Нэвтрэх, JWT access token авах (HttpOnly cookie-д мөн тавина)' })
  @ApiResponse({ status: 200, description: '{ accessToken, user }' })
  @ApiResponse({ status: 400, description: 'Validation алдаа' })
  @ApiResponse({ status: 401, description: 'Email эсвэл нууц үг буруу' })
  @ApiResponse({ status: 429, description: 'Хэт олон оролдлого' })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto);
    const seconds = Number(this.config.get('JWT_EXPIRES_IN_SECONDS') ?? 3600);
    res.cookie(AUTH_COOKIE, result.accessToken, {
      httpOnly: true, // JavaScript-ээс уншигдахгүй (XSS-ээс хамгаална)
      sameSite: 'lax',
      secure: this.config.get('NODE_ENV') === 'production', // production дээр зөвхөн HTTPS
      maxAge: seconds * 1000,
      path: '/',
    });
    return result;
  }

  @Public()
  @HttpCode(204)
  @Post('logout')
  @ApiOperation({ summary: 'Гарах: cookie-г цэвэрлэнэ' })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(AUTH_COOKIE, { path: '/' });
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Өөрийн мэдээлэл' })
  @ApiResponse({ status: 401, description: 'Token хүчингүй' })
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}