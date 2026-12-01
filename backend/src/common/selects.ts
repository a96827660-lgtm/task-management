import type { Prisma } from '@prisma/client';

/** passwordHash-ийг хэзээ ч API response-д буцаахгүй */
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} satisfies Prisma.UserSelect;
