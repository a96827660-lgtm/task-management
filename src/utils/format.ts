import type { Role, Task, TaskPriority, TaskStatus, User } from '../api/types'

export const STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: 'Хийх',
  IN_PROGRESS: 'Хийгдэж байна',
  DONE: 'Дууссан',
}

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: 'Бага',
  MEDIUM: 'Дунд',
  HIGH: 'Өндөр',
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Админ',
  USER: 'Хэрэглэгч',
}

const pad = (n: number) => String(n).padStart(2, '0')

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${formatDate(iso)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** <input type="datetime-local"> -д зориулсан утга */
export function toInputValue(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  return `${formatDate(iso)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  return task.status !== 'DONE' && task.dueDate !== null && new Date(task.dueDate) < new Date()
}

/** Засах, устгах: үүсгэгч эсвэл ADMIN */
export function canEditTask(user: User, task: Task): boolean {
  return user.role === 'ADMIN' || task.createdBy === user.id
}

/** Төлөв өөрчлөх: үүсгэгч, ADMIN эсвэл хариуцагч */
export function canChangeStatus(user: User, task: Task): boolean {
  return canEditTask(user, task) || task.assignedTo === user.id
}
