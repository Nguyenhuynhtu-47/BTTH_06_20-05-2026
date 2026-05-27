import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiClient from '../utils/apiClient'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

const readUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/auth/login', {
        email,
        password,
      })
      const token = response.data?.token || ''
      const user = response.data?.user || null

      if (token) {
        localStorage.setItem(TOKEN_KEY, token)
      }

      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user))
      }

      return { token, user }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể đăng nhập. Vui lòng kiểm tra thông tin.'
      return rejectWithValue(message)
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: readUser(),
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.token = ''
      state.user = null
      state.error = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
    clearAuthError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.token
        state.user = action.payload.user
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { logout, clearAuthError } = authSlice.actions
export default authSlice.reducer
