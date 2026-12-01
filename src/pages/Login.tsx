import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Field from '../components/Field'
import { useToast } from '../hooks/useToast'
import { useAppDispatch } from '../store/hooks'
import { login } from '../store/authSlice'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!EMAIL_RE.test(email.trim())) next.email = 'Зөв email оруулна уу'
    if (!password) next.password = 'Нууц үг оруулна уу'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const result = await dispatch(login({ email: email.trim(), password }))
    setSubmitting(false)
    if (login.fulfilled.match(result)) {
      const from = (location.state as { from?: string } | null)?.from ?? '/'
      navigate(from, { replace: true })
    } else {
      toast.error(result.payload ?? 'Нэвтрэхэд алдаа гарлаа')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={onSubmit} className="card w-full max-w-sm space-y-4" noValidate>
        <h1 className="text-xl font-semibold">Нэвтрэх</h1>
        <Field label="Email" error={errors.email}>
          <input
            className="input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Нууц үг" error={errors.password}>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
          {submitting ? 'Нэвтэрч байна...' : 'Нэвтрэх'}
        </button>
        <p className="text-center text-sm text-slate-600">
          Бүртгэлгүй юу?{' '}
          <Link to="/register" className="text-indigo-600 hover:underline">
            Бүртгүүлэх
          </Link>
        </p>
      </form>
    </div>
  )
}
