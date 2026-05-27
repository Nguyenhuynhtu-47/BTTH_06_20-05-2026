import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiClient, { withAuthHeader } from '../utils/apiClient'

const buildCartState = (data) => ({
  id: data?.id || null,
  items: data?.items || [],
  subtotal: data?.subtotal || 0,
  totalItems: data?.totalItems || 0,
})

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/cart', {
        headers: withAuthHeader(),
      })
      return buildCartState(response.data?.data)
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể tải giỏ hàng. Vui lòng thử lại.'
      return rejectWithValue(message)
    }
  },
)

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(
        '/api/cart/items',
        { productId, quantity },
        { headers: withAuthHeader() },
      )
      return buildCartState(response.data?.data)
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể thêm sản phẩm vào giỏ hàng.'
      return rejectWithValue(message)
    }
  },
)

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(
        `/api/cart/items/${itemId}`,
        { quantity },
        { headers: withAuthHeader() },
      )
      return buildCartState(response.data?.data)
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể cập nhật giỏ hàng.'
      return rejectWithValue(message)
    }
  },
)

export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (itemId, { rejectWithValue }) => {
    try {
      const response = await apiClient.delete(`/api/cart/items/${itemId}`, {
        headers: withAuthHeader(),
      })
      return buildCartState(response.data?.data)
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Không thể xóa sản phẩm khỏi giỏ hàng.'
      return rejectWithValue(message)
    }
  },
)

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.delete('/api/cart/clear', {
        headers: withAuthHeader(),
      })
      return buildCartState(response.data?.data)
    } catch (error) {
      const message =
        error.response?.data?.message || 'Không thể làm trống giỏ hàng.'
      return rejectWithValue(message)
    }
  },
)

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    id: null,
    items: [],
    subtotal: 0,
    totalItems: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearCartError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false
        Object.assign(state, action.payload)
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        Object.assign(state, action.payload)
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        Object.assign(state, action.payload)
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        Object.assign(state, action.payload)
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        Object.assign(state, action.payload)
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearCartError } = cartSlice.actions
export default cartSlice.reducer
