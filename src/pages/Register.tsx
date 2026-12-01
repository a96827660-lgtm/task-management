import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/client'
import { authApi } from '../api/services'
import Field from '../components/Field'
import { useToast } from '../hooks/useToast'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface Errors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export default function Register() {
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (!form.name.trim()) next.name = 'Нэр оруулна уу'
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Зөв email оруулна уу'
    if (form.password.length < 8) next.password = 'Нууц үг 8-аас доошгүй тэмдэгттэй байх ёстой'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Нууц үг таарахгүй байна'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await authApi.register({ ...form, name: form.name.trim(), email: form.email.trim() })
      toast.success('Амжилттай бүртгэгдлээ. Одоо нэвтэрнэ үү')
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <form onSubmit={onSubmit} className="card w-full max-w-sm space-y-4" noValidate>
        <h1 className="text-xl font-semibold">Бүртгүүлэх</h1>
        <Field label="Нэр" error={errors.name}>
          <input className="input" autoComplete="name" value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Нууц үг (8+ тэмдэгт)" error={errors.password}>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
          />
        </Field>
        <Field label="Нууц үг давтах" error={errors.confirmPassword}>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={set('confirmPassword')}
          />
        </Field>
        <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
          {submitting ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}
        </button>
        <p className="text-center text-sm text-slate-600">
          Бүртгэлтэй юу?{' '}
          <Link to="/login" className="text-indigo-600 hover:underline">
            Нэвтрэх
          </Link>
        </p>
      </form>
    </div>
  )
}
