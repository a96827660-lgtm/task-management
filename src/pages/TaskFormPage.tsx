import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { tasksApi, usersApi } from '../api/services'
import { TASK_PRIORITIES, TASK_STATUSES } from '../api/types'
import type { Task, TaskPayload, TaskPriority, TaskStatus } from '../api/types'
import ErrorBox from '../components/ErrorBox'
import Field from '../components/Field'
import Spinner from '../components/Spinner'
import { useApi } from '../hooks/useApi'
import { useToast } from '../hooks/useToast'
import { useAppSelector } from '../store/hooks'
import { canEditTask, PRIORITY_LABEL, STATUS_LABEL, toInputValue } from '../utils/format'

interface FormState {
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  assignedTo: string
}

const emptyForm: FormState = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  status: 'TODO',
  dueDate: '',
  assignedTo: '',
}

/** Үүсгэх (/tasks/new) болон засах (/tasks/:id/edit) нэг форм */
export default function TaskFormPage() {
  const { id } = useParams()
  const taskId = id ? Number(id) : null
  const isEdit = taskId !== null
  const navigate = useNavigate()
  const toast = useToast()
  const user = useAppSelector((s) => s.auth.user)

  const [form, setForm] = useState<FormState>(emptyForm)
  const [titleError, setTitleError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { data: assignees } = useApi(() => usersApi.assignees(), [])
  const { data: task, loading, error, reload } = useApi<Task | null>(
    () => (taskId !== null ? tasksApi.get(taskId) : Promise.resolve(null)),
    [taskId],
  )

  // Засах үед одоогийн утгыг формд бөглөнө
  useEffect(() => {
    if (!task) return
    setForm({
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      status: task.status,
      dueDate: toInputValue(task.dueDate),
      assignedTo: task.assignedTo ? String(task.assignedTo) : '',
    })
  }, [task])

  const set =
    <K extends keyof FormState>(key: K) =>
    (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [key]: e.target.value as FormState[K] }))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const title = form.title.trim()
    if (!title) return setTitleError('Даалгаврын нэр заавал оруулна')
    if (title.length > 255) return setTitleError('Нэр 255 тэмдэгтээс хэтрэхгүй байх ёстой')
    setTitleError('')

    const payload: TaskPayload = {
      title,
      description: form.description.trim() || null,
      priority: form.priority,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      assignedTo: form.assignedTo ? Number(form.assignedTo) : null,
    }
    if (isEdit) payload.status = form.status

    setSubmitting(true)
    try {
      const saved = taskId !== null ? await tasksApi.update(taskId, payload) : await tasksApi.create(payload)
      toast.success(isEdit ? 'Даалгавар шинэчлэгдлээ' : 'Даалгавар үүслээ')
      navigate(`/tasks/${saved.id}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <Spinner />
  if (isEdit && error) return <ErrorBox message={error} onRetry={reload} />
  if (isEdit && task && user && !canEditTask(user, task)) {
    return (
      <div className="space-y-3">
        <ErrorBox message="Зөвхөн үүсгэгч эсвэл ADMIN даалгаврыг засна. Хариуцагч зөвхөн төлөв өөрчилнө." />
        <Link to={`/tasks/${task.id}`} className="btn btn-secondary">
          Буцах
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold">{isEdit ? 'Даалгавар засах' : 'Шинэ даалгавар'}</h1>
      <form onSubmit={onSubmit} className="card mt-6 space-y-4" noValidate>
        <Field label="Нэр *" error={titleError}>
          <input className="input" value={form.title} onChange={set('title')} maxLength={255} />
        </Field>
        <Field label="Тайлбар">
          <textarea className="input min-h-28" value={form.description} onChange={set('description')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Priority">
            <select className="input" value={form.priority} onChange={set('priority')}>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Хугацаа">
            <input className="input" type="datetime-local" value={form.dueDate} onChange={set('dueDate')} />
          </Field>
          <Field label="Хариуцагч">
            <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
              <option value="">Хариуцагчгүй</option>
              {assignees?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} (ID: {u.id})
                </option>
              ))}
            </select>
          </Field>
          {isEdit && (
            <Field label="Төлөв">
              <select className="input" value={form.status} onChange={set('status')}>
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Link to={isEdit ? `/tasks/${taskId}` : '/tasks'} className="btn btn-secondary">
            Болих
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Хадгалж байна...' : 'Хадгалах'}
          </button>
        </div>
      </form>
    </div>
  )
}
