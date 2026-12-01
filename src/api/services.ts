import { api } from './client'
import type {
  LoginPayload,
  LoginResponse,
  Paginated,
  RegisterPayload,
  Role,
  Task,
  TaskPayload,
  TaskQuery,
  TaskStats,
  TaskStatus,
  User,
  UserRef,
} from './types'

export const authApi = {
  login: (payload: LoginPayload) => api.post<LoginResponse>('/auth/login', payload).then((r) => r.data),
  register: (payload: RegisterPayload) => api.post<User>('/auth/register', payload).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout').then(() => undefined),
}

export const tasksApi = {
  list: (params: TaskQuery) => api.get<Paginated<Task>>('/tasks', { params }).then((r) => r.data),
  stats: () => api.get<TaskStats>('/tasks/stats').then((r) => r.data),
  get: (id: number) => api.get<Task>(`/tasks/${id}`).then((r) => r.data),
  create: (payload: TaskPayload) => api.post<Task>('/tasks', payload).then((r) => r.data),
  update: (id: number, payload: Partial<TaskPayload>) =>
    api.patch<Task>(`/tasks/${id}`, payload).then((r) => r.data),
  updateStatus: (id: number, status: TaskStatus) =>
    api.patch<Task>(`/tasks/${id}/status`, { status }).then((r) => r.data),
  remove: (id: number) => api.delete(`/tasks/${id}`).then(() => undefined),
}

export const usersApi = {
  list: () => api.get<User[]>('/users').then((r) => r.data),
  assignees: () => api.get<UserRef[]>('/users/assignees').then((r) => r.data),
  updateRole: (id: number, role: Role) =>
    api.patch<User>(`/users/${id}/role`, { role }).then((r) => r.data),
}
