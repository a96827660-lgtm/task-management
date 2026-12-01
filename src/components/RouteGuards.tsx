import { Navigate, Outlet, useLocation } from 'react-router'
import type { Role } from '../api/types'
import { useAppSelector } from '../store/hooks'
import Spinner from './Spinner'

/** Нэвтрээгүй бол Login руу шилжүүлнэ; roles өгвөл эрхийг шалгана */
export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, initializing } = useAppSelector((s) => s.auth)
  const location = useLocation()

  if (initializing) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <Outlet />
}

/** Login / Register: нэвтэрсэн бол Dashboard руу */
export function GuestRoute() {
  const { user, initializing } = useAppSelector((s) => s.auth)
  if (initializing) return <Spinner />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
