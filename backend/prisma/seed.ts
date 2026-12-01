import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n: number) => new Date(Date.now() + n * DAY);

async function upsertUser(
  name: string,
  email: string,
  password: string,
  role: 'ADMIN' | 'USER',
) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, role, passwordHash: await hash(password, 10) },
  });
}

async function main() {
  const admin = await upsertUser('Admin', 'admin@example.com', 'AdminPass123!', 'ADMIN');
  const user1 = await upsertUser('User 1', 'user1@example.com', 'UserPass123!', 'USER');
  const user2 = await upsertUser('User 2', 'user2@example.com', 'UserPass123!', 'USER');

  // Даалгаврыг зөвхөн хоосон байхад нэг удаа оруулна (seed-ийг дахин ажиллуулахад давхардахгүй)
  if ((await prisma.task.count()) === 0) {
    const tasks: {
      title: string;
      description?: string;
      status: TaskStatus;
      priority: TaskPriority;
      dueDate: Date | null;
      assignedTo: number | null;
      createdBy: number;
    }[] = [
      { title: 'Login page хөгжүүлэх', description: 'React дээр нэвтрэх форм хийх', status: 'TODO', priority: 'HIGH', dueDate: daysFromNow(3), assignedTo: user1.id, createdBy: admin.id },
      { title: 'REST API холбох', description: 'Frontend-ийг NestJS API-тай холбох', status: 'IN_PROGRESS', priority: 'MEDIUM', dueDate: daysFromNow(5), assignedTo: user2.id, createdBy: admin.id },
      { title: 'Database schema', description: 'users, tasks хүснэгтийн загвар', status: 'DONE', priority: 'LOW', dueDate: daysFromNow(-2), assignedTo: user1.id, createdBy: admin.id },
      { title: 'Register form validation', status: 'TODO', priority: 'MEDIUM', dueDate: daysFromNow(-1), assignedTo: user2.id, createdBy: user1.id },
      { title: 'Swagger documentation бичих', status: 'IN_PROGRESS', priority: 'HIGH', dueDate: daysFromNow(2), assignedTo: user1.id, createdBy: admin.id },
      { title: 'Dashboard статистик', status: 'TODO', priority: 'HIGH', dueDate: daysFromNow(7), assignedTo: user2.id, createdBy: user2.id },
      { title: 'JWT guard тохируулах', status: 'DONE', priority: 'HIGH', dueDate: daysFromNow(-5), assignedTo: admin.id, createdBy: admin.id },
      { title: 'README бичих', status: 'TODO', priority: 'LOW', dueDate: daysFromNow(10), assignedTo: user1.id, createdBy: user1.id },
      { title: 'API тест хийх', status: 'IN_PROGRESS', priority: 'MEDIUM', dueDate: daysFromNow(-3), assignedTo: user2.id, createdBy: admin.id },
      { title: 'GitHub-д оруулах', status: 'TODO', priority: 'LOW', dueDate: null, assignedTo: null, createdBy: admin.id },
    ];
    await prisma.task.createMany({ data: tasks });
  }

  console.log('Seed дууслаа:');
  console.log('  ADMIN  admin@example.com / AdminPass123!');
  console.log('  USER   user1@example.com / UserPass123!');
  console.log('  USER   user2@example.com / UserPass123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
