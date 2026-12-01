import { NavLink, Outlet } from 'react-router'
import { authApi } from '../api/services'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { logout } from '../store/authSlice'
import { ROLE_LABEL } from '../utils/format'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
  }`

export default function Layout() {
  const user = useAppSelector((s) => s.auth.user)
  const dispatch = useAppDispatch()
  if (!user) return null

  function onLogout() {
    // Backend cookie-g tseverlene; hariug huleehgui, shuud garna
    void authApi.logout().catch(() => undefined)
    dispatch(logout())
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <span className="text-lg font-semibold text-indigo-600">Даалгавар</span>
          <nav className="flex flex-wrap gap-1">
            <NavLink to="/" end className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/tasks" className={linkClass}>
              Даалгаврууд
            </NavLink>
            {user.role === 'ADMIN' && (
              <NavLink to="/users" className={linkClass}>
                Хэрэглэгчид
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-slate-600">
              {user.name} <span className="text-slate-400">({ROLE_LABEL[user.role]})</span>
            </span>
            <button type="button" className="btn btn-secondary" onClick={onLogout}>
              Гарах
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}