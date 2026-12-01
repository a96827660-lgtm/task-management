import { useMemo } from 'react'
import { addToast } from '../store/toastSlice'
import { useAppDispatch } from '../store/hooks'

export function useToast() {
  const dispatch = useAppDispatch()
  return useMemo(
    () => ({
      success: (message: string) => dispatch(addToast('success', message)),
      error: (message: string) => dispatch(addToast('error', message)),
    }),
    [dispatch],
  )
}
