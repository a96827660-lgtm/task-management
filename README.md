# Даалгаврын удирдлагын систем (Task Management System)

Full-stack вэб систем: **React + Vite + Redux Toolkit + React Router + Axios + Tailwind CSS** (frontend), **NestJS + Prisma + MySQL + JWT** (backend).

```
.
├── src/, public/, index.html ...   Frontend (React)
└── backend/                        Backend (NestJS)
    ├── prisma/                     schema, migration, seed
    ├── src/                        auth, users, tasks модулиуд
    └── scripts/smoke-test.mjs      API автомат шалгалт
```

## Шаардлага

- Node.js 20+
- MySQL 8+

## Суулгах, ажиллуулах

### 1. Backendfff

```bash
cd backend
npm install
cp .env.example .env          # DATABASE_URL, JWT_SECRET-ээ тохируулна
npx prisma generate
npm run db:setup              # migration + seed (1 ADMIN, 2 USER, 10 даалгавар)
npm run start:dev             # http://localhost:3000
```

`.env` дээрх `DATABASE_URL`-д MySQL-ийн хэрэглэгч, нууц үг, өгөгдлийн сангийн нэрээ зааж өгнө
(өгөгдлийн сан урьдчилан үүссэн байх шаардлагагүй, `prisma migrate deploy` үүсгэнэ — хэрэглэгчид CREATE эрх хэрэгтэй).

- Swagger: <http://localhost:3000/api/docs>

### 2. Frontend

```bash
# төслийн root хавтаснаас
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:3000
npm run dev                   # http://localhost:5173
```

## Туршилтын хэрэглэгчид (seed)

| Эрх   | Email               | Нууц үг        |
| ----- | ------------------- | -------------- |
| ADMIN | admin@example.com   | AdminPass123!  |
| USER  | user1@example.com   | UserPass123!   |
| USER  | user2@example.com   | UserPass123!   |

## API тест

Backend асаалттай, seed хийсэн үед:

```bash
cd backend
npm run test:smoke
```

Register/давхардсан email, JWT 401, ADMIN/USER эрх, task CRUD, search/filter/pagination,
Dashboard статистик, устгах зэрэг хүлээн авах шалгууруудыг автоматаар шалгаж PASS/FAIL хэвлэнэ.

## Хэрэгжүүлсэн зүйлс

**Backend**

- JWT access token (HS256, богино хугацаатай, `JWT_EXPIRES_IN_SECONDS`), глобал `JwtAuthGuard` + `RolesGuard`; `@Public()` зөвхөн register/login
- bcrypt (`bcryptjs`) hash; `passwordHash` API response-д хэзээ ч буцахгүй
- DTO validation (`class-validator`, `whitelist` + `forbidNonWhitelisted`), `createdBy` зөвхөн JWT-ээс
- Resource-level эрх: ADMIN бүгд; USER өөрийн үүсгэсэн/хуваарилагдсан. Засах/устгах — үүсгэгч эсвэл ADMIN; хариуцагч зөвхөн төлөв
- Стандарт HTTP статус: 400, 401, 403, 404, 409 (+ 429 login rate limit)
- Prisma ORM (parameterized query), migration, seed; CORS; `@nestjs/throttler` (login минутад 10)
- Swagger (`/api/docs`) — request/response, алдааны статусууд

**Frontend**

- Login / Register (validation), Dashboard (бодит статистик), Task List (хайлт, төлөв/priority/хариуцагчаар шүүх, эрэмбэ, pagination — шүүлтүүр URL-д хадгалагдана), Task Create/Edit, Task Detail (төлөв өөрчлөх, устгах баталгаажуулалттай), Users (ADMIN), 404
- Protected route, role-based route, token хүчингүй (401) болбол автоматаар Login руу
- Refresh хийхэд token-оор `/auth/me` болон бүх өгөгдлийг API-аас дахин уншина
- Loading, error, toast мэдэгдэл, responsive дизайн

## API endpoint-ууд

| Method | Endpoint              | Эрх                     |
| ------ | --------------------- | ----------------------- |
| POST   | /auth/register        | Public                  |
| POST   | /auth/login           | Public                  |
| GET    | /auth/me              | Нэвтэрсэн               |
| GET    | /users                | ADMIN                   |
| GET    | /users/assignees      | Нэвтэрсэн (нэр, ID)     |
| GET    | /users/:id            | ADMIN / өөрөө           |
| PATCH  | /users/:id/role       | ADMIN                   |
| GET    | /tasks                | Эрхийн хүрээнд          |
| GET    | /tasks/stats          | Эрхийн хүрээнд          |
| GET    | /tasks/:id            | Харах эрхтэй            |
| POST   | /tasks                | Нэвтэрсэн               |
| PATCH  | /tasks/:id            | Үүсгэгч / ADMIN         |
| PATCH  | /tasks/:id/status     | Үүсгэгч / ADMIN / хариуцагч |
| DELETE | /tasks/:id            | Үүсгэгч / ADMIN         |

`GET /tasks` query: `search`, `status`, `priority`, `assignedTo`, `sortBy` (`createdAt|dueDate|title|priority|status`), `sortOrder` (`asc|desc`), `page`, `limit`.

## Production зөвлөмж

- HTTPS ашиглах; JWT-г Secure, HttpOnly, SameSite cookie-д хадгалахад шилжүүлж болно (одоо localStorage + Bearer header)
- `JWT_SECRET`-д урт санамсаргүй утга; `.env`-г GitHub-д оруулахгүй (`.gitignore`-д орсон)
- `CORS_ORIGIN`-д зөвхөн жинхэнэ frontend домайн

## Lint / build

```bash
npm run lint      # frontend
npm run build     # frontend
cd backend && npm run build
```
