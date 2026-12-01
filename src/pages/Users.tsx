import { getErrorMessage } from '../api/client'
import { usersApi } from '../api/services'
import { ROLES } from '../api/types'
import type { Role } from '../api/types'
import ErrorBox from '../components/ErrorBox'
import Spinner from '../components/Spinner'
import { useApi } from '../hooks/useApi'
import { useToast } from '../hooks/useToast'
import { useAppSelector } from '../store/hooks'
import { formatDate, ROLE_LABEL } from '../utils/format'

export default function Users() {
  const me = useAppSelector((s) => s.auth.user)
  const toast = useToast()
  const { data: users, loading, error, reload } = useApi(() => usersApi.list(), [])

  async function changeRole(id: number, role: Role) {
    try {
      await usersApi.updateRole(id, role)
      toast.success('Эрх шинэчлэгдлээ')
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
    reload()
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Хэрэглэгчид</h1>
      <div className="mt-6">
        {loading && !users && <Spinner />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {users && (
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Нэр</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Бүртгүүлсэн</th>
                  <th className="px-4 py-3">Эрх</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3">{u.id}</td>
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <select
                        className="input w-auto"
                        value={u.role}
                        disabled={u.id === me?.id}
                        title={u.id === me?.id ? 'Өөрийн эрхийг өөрчлөх боломжгүй' : undefined}
                        onChange={(e) => void changeRole(u.id, e.target.value as Role)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABEL[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
