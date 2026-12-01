import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { clearToken, getErrorMessage, readToken, saveToken } from '../api/client'
import { authApi } from '../api/services'
import type { LoginPayload, LoginResponse, User } from '../api/types'

interface AuthState {
  user: User | null
  token: string | null
  /** Refresh хийсний дараа token-оор хэрэглэгчийг дахин уншиж байгаа үе */
  initializing: boolean
}

const initialToken = readToken()

const initialState: AuthState = {
  user: null,
  token: initialToken,
  initializing: initialToken !== null,
}

export const login = createAsyncThunk<LoginResponse, LoginPayload, { rejectValue: string }>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const result = await authApi.login(payload)
      saveToken(result.accessToken)
      return result
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchMe = createAsyncThunk<User, void, { rejectValue: string }>(
  'auth/fetchMe',
  async (_arg, { rejectWithValue }) => {
    try {
      return await authApi.me()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** Logout: клиент дээрх token, хэрэглэгчийн мэдээллийг цэвэрлэнэ */
    logout(state) {
      clearToken()
      state.user = null
      state.token = null
      state.initializing = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.token = action.payload.accessToken
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload
        state.initializing = false
      })
      .addCase(fetchMe.rejected, (state) => {
        clearToken()
        state.user = null
        state.token = null
        state.initializing = false
      })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer
