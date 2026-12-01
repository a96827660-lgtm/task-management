import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { tasksApi, usersApi } from '../api/services'
import { TASK_PRIORITIES, TASK_STATUSES } from '../api/types'
import type { Task } from '../api/types'
import { PriorityBadge, StatusBadge } from '../components/Badges'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorBox from '../components/ErrorBox'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import { useApi } from '../hooks/useApi'
import { useToast } from '../hooks/useToast'
import { useAppSelector } from '../store/hooks'
import { canEditTask, formatDate, isOverdue, PRIORITY_LABEL, STATUS_LABEL } from '../utils/format'

const PAGE_SIZE = 10

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Үүсгэсэн огноо (шинэ эхэнд)' },
  { value: 'createdAt:asc', label: 'Үүсгэсэн огноо (хуучин эхэнд)' },
  { value: 'dueDate:asc', label: 'Хугацаа (ойр эхэнд)' },
  { value: 'dueDate:desc', label: 'Хугацаа (хол эхэнд)' },
  { value: 'title:asc', label: 'Нэр (А-Я)' },
]

export default function TaskList() {
  const user = useAppSelector((s) => s.auth.user)
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [searchText, setSearchText] = useState(params.get('search') ?? '')
  const [toDelete, setToDelete] = useState<Task | null>(null)
  const [deleting, setDeleting] = useState(false)

  const page = Number(params.get('page')) || 1
  const sort = params.get('sort') ?? 'createdAt:desc'
  const status = params.get('status') ?? ''
  const priority = params.get('priority') ?? ''
  const assignedTo = params.get('assignedTo') ?? ''
  const search = params.get('search') ?? ''

  // URL-д хадгалдаг тул refresh хийхэд шүүлтүүр хэвээр үлдэнэ
  const setParam = useCallback(
    (key: string, value: string) =>
      setParams(
        (prev) => {
          if ((prev.get(key) ?? '') === value) return prev
          const next = new URLSearchParams(prev)
          if (value) next.set(key, value)
          else next.delete(key)
          if (key !== 'page') next.delete('page')
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  // Хайлтыг 300ms хүлээж илгээнэ
  useEffect(() => {
    const timer = setTimeout(() => setParam('search', searchText.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchText, setParam])

  const { data: assignees } = useApi(() => usersApi.assignees(), [])

  const { data, loading, error, reload } = useApi(() => {
    const [sortBy, sortOrder] = sort.split(':')
    return tasksApi.list({
      search: search || undefined,
      status: status || undefined,
      priority: priority || undefined,
      assignedTo: assignedTo || undefined,
      sortBy,
      sortOrder,
      page,
      limit: PAGE_SIZE,
    })
  }, [page, sort, status, priority, assignedTo, search])

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await tasksApi.remove(toDelete.id)
      toast.success('Даалгавар устгагдлаа')
      setToDelete(null)
      if (data && data.items.length === 1 && page > 1) setParam('page', String(page - 1))
      else reload()
    } catch (e) {
      toast.error(getErrorMessage(e))
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Даалгаврууд</h1>
        <Link to="/tasks/new" className="btn btn-primary">
          + Шинэ даалгавар
        </Link>
      </div>

      <div className="card mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          className="input lg:col-span-2"
          placeholder="Нэрээр хайх..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select className="input" value={status} onChange={(e) => setParam('status', e.target.value)}>
          <option value="">Бүх төлөв</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select className="input" value={priority} onChange={(e) => setParam('priority', e.target.value)}>
          <option value="">Бүх priority</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABEL[p]}
            </option>
          ))}
        </select>
        <select className="input" value={assignedTo} onChange={(e) => setParam('assignedTo', e.target.value)}>
          <option value="">Бүх хариуцагч</option>
          {assignees?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select className="input sm:col-span-2 lg:col-span-5" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4">
        {loading && !data && <Spinner />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {data && (
          <>
            <div className={`card overflow-x-auto p-0 ${loading ? 'opacity-60' : ''}`}>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Нэр</th>
                    <th className="px-4 py-3">Төлөв</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Хариуцагч</th>
                    <th className="px-4 py-3">Хугацаа</th>
                    <th className="px-4 py-3">Үүсгэсэн</th>
                    <th className="px-4 py-3 text-right">Үйлдэл</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        Даалгавар олдсонгүй
                      </td>
                    </tr>
                  )}
                  {data.items.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3 font-medium">
                        <Link to={`/tasks/${t.id}`} className="text-indigo-600 hover:underline">
                          {t.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td className="px-4 py-3">{t.assignee?.name ?? '—'}</td>
                      <td className={`px-4 py-3 ${isOverdue(t) ? 'font-medium text-red-600' : ''}`}>
                        {formatDate(t.dueDate)}
                      </td>
                      <td className="px-4 py-3">{formatDate(t.createdAt)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Link to={`/tasks/${t.id}`} className="btn btn-secondary mr-2">
                          Харах
                        </Link>
                        {user && canEditTask(user, t) && (
                          <>
                            <Link to={`/tasks/${t.id}/edit`} className="btn btn-secondary mr-2">
                              Засах
                            </Link>
                            <button type="button" className="btn btn-danger" onClick={() => setToDelete(t)}>
                              Устгах
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onChange={(p) => setParam('page', String(p))}
            />
          </>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Даалгавар устгах"
          message={`"${toDelete.title}" даалгаврыг устгах уу? Энэ үйлдлийг буцаах боломжгүй.`}
          busy={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
