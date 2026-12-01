import type { IncomingHttpHeaders } from 'http';
import type { Role } from '@prisma/client';

/** JWT-ээс тодорхойлогдож DB-ээс шинэчлэгдсэн одоогийн хэрэглэгч */
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthRequest {
  headers: IncomingHttpHeaders;
  user?: AuthUser;
}
