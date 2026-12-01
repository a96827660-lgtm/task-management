import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface Toast {
  id: string
  type: 'success' | 'error'
  message: string
}

const toastSlice = createSlice({
  name: 'toasts',
  initialState: [] as Toast[],
  reducers: {
    addToast: {
      reducer: (state, action: PayloadAction<Toast>) => {
        state.push(action.payload)
      },
      prepare: (type: Toast['type'], message: string) => ({
        payload: { id: nanoid(), type, message },
      }),
    },
    removeToast: (state, action: PayloadAction<string>) => state.filter((t) => t.id !== action.payload),
  },
})

export const { addToast, removeToast } = toastSlice.actions
export default toastSlice.reducer
