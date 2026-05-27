import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import profileReducer from './profileSlice'
import cartReducer from './cartSlice'
import orderReducer from './orderSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    cart: cartReducer,
    orders: orderReducer,
  },
})

export default store
