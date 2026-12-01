import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  /** @example Test User */
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Нэр заавал оруулна' })
  @MaxLength(100)
  name: string;

  /** @example user@example.com */
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email буруу байна' })
  @MaxLength(255)
  email: string;

  /** 8-аас доошгүй тэмдэгт @example UserPass123! */
  @IsString()
  @MinLength(8, { message: 'Нууц үг 8-аас доошгүй тэмдэгттэй байх ёстой' })
  @MaxLength(72)
  password: string;

  /** @example UserPass123! */
  @IsString()
  confirmPassword: string;
}

export class LoginDto {
  /** @example user1@example.com */
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email буруу байна' })
  email: string;

  /** @example UserPass123! */
  @IsString()
  @IsNotEmpty()
  password: string;
}
