import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { tasksApi } from '../api/services'
import { TASK_STATUSES } from '../api/types'
import type { TaskStatus } from '../api/types'
import { PriorityBadge, StatusBadge } from '../components/Badges'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorBox from '../components/ErrorBox'
import Spinner from '../components/Spinner'
import { useApi } from '../hooks/useApi'
import { useToast } from '../hooks/useToast'
import { useAppSelector } from '../store/hooks'
import { canChangeStatus, canEditTask, formatDateTime, isOverdue, STATUS_LABEL } from '../utils/format'

export default function TaskDetail() {
  const { id } = useParams()
  const taskId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const user = useAppSelector((s) => s.auth.user)
  const { data: task, loading, error, reload } = useApi(() => tasksApi.get(taskId), [taskId])
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function changeStatus(status: TaskStatus) {
    try {
      await tasksApi.updateStatus(taskId, status)
      toast.success('Төлөв шинэчлэгдлээ')
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
    reload()
  }

  async function remove() {
    setBusy(true)
    try {
      await tasksApi.remove(taskId)
      toast.success('Даалгавар устгагдлаа')
      navigate('/tasks', { replace: true })
    } catch (e) {
      toast.error(getErrorMessage(e))
      setConfirming(false)
    } finally {
      setBusy(false)
    }
  }

  if (loading && !task) return <Spinner />
  if (error || !task || !user) {
    return (
      <div className="space-y-3">
        <ErrorBox message={error ?? 'Даалгавар олдсонгүй'} onRetry={reload} />
        <Link to="/tasks" className="btn btn-secondary">
          Жагсаалт руу
        </Link>
      </div>
    )
  }

  const rows: [string, ReactNode][] = [
    ['Төлөв', <StatusBadge key="s" status={task.status} />],
    ['Priority', <PriorityBadge key="p" priority={task.priority} />],
    ['Хариуцагч', task.assignee?.name ?? '—'],
    ['Үүсгэсэн', task.creator.name],
    [
      'Хугацаа',
      <span key="d" className={isOverdue(task) ? 'font-medium text-red-600' : ''}>
        {formatDateTime(task.dueDate)}
        {isOverdue(task) && ' (хэтэрсэн)'}
      </span>,
    ],
    ['Үүсгэсэн огноо', formatDateTime(task.createdAt)],
    ['Сүүлд шинэчилсэн', formatDateTime(task.updatedAt)],
  ]

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/tasks" className="text-sm text-indigo-600 hover:underline">
        ← Жагсаалт руу
      </Link>
      <div className="card mt-3">
        <h1 className="text-2xl font-semibold">{task.title}</h1>
        <p className="mt-3 whitespace-pre-wrap text-slate-700">{task.description || 'Тайлбар байхгүй'}</p>

        <dl className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {canChangeStatus(user, task) && (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-600">Төлөв өөрчлөх:</span>
            <select
              className="input w-auto"
              value={task.status}
              onChange={(e) => void changeStatus(e.target.value as TaskStatus)}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
        )}

        {canEditTask(user, task) && (
          <div className="mt-4 flex gap-2">
            <Link to={`/tasks/${task.id}/edit`} className="btn btn-secondary">
              Засах
            </Link>
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
              Устгах
            </button>
          </div>
        )}
      </div>

      {confirming && (
        <ConfirmDialog
          title="Даалгавар устгах"
          message={`"${task.title}" даалгаврыг устгах уу? Энэ үйлдлийг буцаах боломжгүй.`}
          busy={busy}
          onConfirm={() => void remove()}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
