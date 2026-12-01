import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { removeToast } from '../store/toastSlice'
import type { Toast } from '../store/toastSlice'

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(toast.id)), 4000)
    return () => clearTimeout(timer)
  }, [dispatch, toast.id])

  const color = toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
  return (
    <div className={`${color} flex items-start gap-3 rounded-md px-4 py-3 text-sm text-white shadow-lg`} role="status">
      <span className="flex-1">{toast.message}</span>
      <button type="button" aria-label="Хаах" onClick={() => dispatch(removeToast(toast.id))}>
        ×
      </button>
    </div>
  )
}

export default function Toasts() {
  const toasts = useAppSelector((s) => s.toasts)
  return (
    <div className="fixed right-4 top-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  )
}
