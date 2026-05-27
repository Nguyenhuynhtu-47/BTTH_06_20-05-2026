import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiClient, { withAuthHeader } from '../utils/apiClient'

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/orders', payload, {
        headers: withAuthHeader(),
      })
      return response.data?.data
    } catch (error) {
      const message =
        error.response?.data?.message || 'Không thể đặt hàng. Vui lòng thử lại.'
      return rejectWithValue(message)
    }
  },
)

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/orders', {
        headers: withAuthHeader(),
      })
      return response.data?.data || []
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể tải lịch sử đơn hàng.'
      return rejectWithValue(message)
    }
  },
)

export const fetchOrderDetail = createAsyncThunk(
  'orders/fetchOrderDetail',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/api/orders/${orderId}`, {
        headers: withAuthHeader(),
      })
      return response.data?.data
    } catch (error) {
      const message =
        error.response?.data?.message || 'Không thể tải đơn hàng.'
      return rejectWithValue(message)
    }
  },
)

export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(
        `/api/orders/${orderId}/cancel`,
        {},
        { headers: withAuthHeader() },
      )
      return response.data?.data
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể cập nhật trạng thái đơn hàng.'
      return rejectWithValue(message)
    }
  },
)

export const fetchAdminOrders = createAsyncThunk(
  'orders/fetchAdminOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/admin/orders', {
        headers: withAuthHeader(),
      })
      return response.data?.data || []
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể tải danh sách đơn hàng.'
      return rejectWithValue(message)
    }
  },
)

export const updateAdminOrderStatus = createAsyncThunk(
  'orders/updateAdminOrderStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(
        `/api/admin/orders/${orderId}/status`,
        { status },
        { headers: withAuthHeader() },
      )
      return response.data?.data
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể cập nhật trạng thái đơn hàng.'
      return rejectWithValue(message)
    }
  },
)

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    list: [],
    current: null,
    loading: false,
    error: null,
    adminList: [],
    adminLoading: false,
  },
  reducers: {
    clearOrderError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false
        state.current = action.payload
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchOrderDetail.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrderDetail.fulfilled, (state, action) => {
        state.loading = false
        state.current = action.payload
      })
      .addCase(fetchOrderDetail.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.current = action.payload
        state.list = state.list.map((order) =>
          order.id === action.payload.id ? action.payload : order,
        )
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(fetchAdminOrders.pending, (state) => {
        state.adminLoading = true
        state.error = null
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.adminLoading = false
        state.adminList = action.payload
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.adminLoading = false
        state.error = action.payload
      })
      .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
        state.adminList = state.adminList.map((order) =>
          order.id === action.payload.id ? action.payload : order,
        )
      })
      .addCase(updateAdminOrderStatus.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearOrderError } = orderSlice.actions
export default orderSlice.reducer
