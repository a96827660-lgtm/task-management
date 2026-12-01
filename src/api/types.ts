///Backend-ees ymar medeelel irehiig TypeScript-d zaana.
export const ROLES = ['ADMIN', 'USER'] as const
export type Role = (typeof ROLES)[number]

export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export interface User {
  id: number
  name: string
  email: string
  role: Role
  createdAt?: string
}

export interface UserRef {
  id: number
  name: string
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  assignedTo: number | null
  createdBy: number
  createdAt: string
  updatedAt: string
  assignee: UserRef | null
  creator: UserRef
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface TaskStats {
  total: number
  todo: number
  inProgress: number
  done: number
  overdue: number
}

export interface TaskPayload {
  title: string
  description?: string | null
  priority?: TaskPriority
  dueDate?: string | null
  assignedTo?: number | null
  status?: TaskStatus
}

export interface TaskQuery {
  search?: string
  status?: string
  priority?: string
  assignedTo?: string
  sortBy?: string
  sortOrder?: string
  page?: number
  limit?: number
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginResponse {
  accessToken: string
  user: User
}
