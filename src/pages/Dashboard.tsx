import { Link } from 'react-router'
import { tasksApi } from '../api/services'
import ErrorBox from '../components/ErrorBox'
import Spinner from '../components/Spinner'
import { useApi } from '../hooks/useApi'
import { useAppSelector } from '../store/hooks'

export default function Dashboard() {
  const user = useAppSelector((s) => s.auth.user)
  const { data: stats, loading, error, reload } = useApi(() => tasksApi.stats(), [])

  const cards = stats
    ? [
        { label: 'Нийт', value: stats.total, color: 'text-slate-900', to: '/tasks' },
        { label: 'Хийх (TODO)', value: stats.todo, color: 'text-slate-600', to: '/tasks?status=TODO' },
        { label: 'Хийгдэж байна', value: stats.inProgress, color: 'text-blue-600', to: '/tasks?status=IN_PROGRESS' },
        { label: 'Дууссан', value: stats.done, color: 'text-green-600', to: '/tasks?status=DONE' },
        { label: 'Хугацаа хэтэрсэн', value: stats.overdue, color: 'text-red-600', to: '/tasks?sort=dueDate:asc' },
      ]
    : []

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">
        {user?.role === 'ADMIN' ? 'Бүх даалгаврын статистик' : 'Таны үүсгэсэн болон танд хуваарилагдсан даалгавар'}
      </p>

      <div className="mt-6">
        {loading && <Spinner />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {stats && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {cards.map((c) => (
              <Link key={c.label} to={c.to} className="card block transition hover:shadow-md">
                <div className="text-sm text-slate-500">{c.label}</div>
                <div className={`mt-2 text-3xl font-bold ${c.color}`}>{c.value}</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
