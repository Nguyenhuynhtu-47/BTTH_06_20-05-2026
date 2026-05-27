import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { message } from 'antd'
import AppLayout from '../components/layout/AppLayout'
import { fetchCart } from '../store/cartSlice'
import { createOrder } from '../store/orderSlice'

const formatMoney = (value) => {
  if (value === null || value === undefined) return '---'
  const number = Number(value)
  if (Number.isNaN(number)) return '---'
  return number.toLocaleString('vi-VN')
}

function Checkout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { items, subtotal, totalItems } = useSelector((state) => state.cart)
  const { data: profile } = useSelector((state) => state.profile)
  const { loading, error } = useSelector((state) => state.orders)

  const [form, setForm] = useState({
    customerName: profile?.fullName || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    note: '',
  })

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  useEffect(() => {
    if (profile) {
      setForm((prev) => ({
        ...prev,
        customerName: profile.fullName || prev.customerName,
        phone: profile.phone || prev.phone,
        address: profile.address || prev.address,
      }))
    }
  }, [profile])

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  const hasItems = items.length > 0

  const selectedIds = useMemo(() => {
    const ids = location.state?.itemIds
    if (!Array.isArray(ids)) return []
    return ids
  }, [location.state])

  const selectedItems = useMemo(() => {
    if (!selectedIds.length) return []
    return items.filter((item) => selectedIds.includes(item.id))
  }, [items, selectedIds])

  const hasSelection = selectedItems.length > 0

  const summary = useMemo(() => {
    if (!hasSelection) {
      return {
        subtotal: 0,
        totalItems: 0,
        shippingFee: 0,
        total: 0,
      }
    }

    const nextSubtotal = selectedItems.reduce(
      (sum, item) => sum + Number(item.totalPrice || 0),
      0,
    )
    const nextTotalItems = selectedItems.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0,
    )

    return {
      subtotal: nextSubtotal,
      totalItems: nextTotalItems,
      shippingFee: 0,
      total: nextSubtotal,
    }
  }, [hasSelection, selectedItems])

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!hasItems) {
      message.warning('Giỏ hàng đang trống.')
      return
    }

    if (!hasSelection) {
      message.warning('Vui lòng chọn sản phẩm để đặt hàng.')
      return
    }

    const result = await dispatch(
      createOrder({
        customerName: form.customerName,
        phone: form.phone,
        address: form.address,
        note: form.note,
        paymentMethod: 'COD',
        itemIds: selectedIds,
      }),
    )

    if (createOrder.fulfilled.match(result)) {
      message.success('Đặt hàng thành công.')
      navigate(`/orders/${result.payload.id}`)
    }
  }

  return (
    <AppLayout className="checkout-page">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Thanh toán</p>
          <h2>Thông tin giao hàng</h2>
          <p className="cart-subtitle">
            Xác nhận địa chỉ nhận hàng và đặt hàng COD.
          </p>
        </div>
        <Link className="products-cta" to="/cart">
          Quay lại giỏ hàng
        </Link>
      </div>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <label>
            Họ và tên
            <input
              type="text"
              value={form.customerName}
              onChange={handleChange('customerName')}
              required
            />
          </label>
          <label>
            Số điện thoại
            <input
              type="text"
              value={form.phone}
              onChange={handleChange('phone')}
              required
            />
          </label>
          <label>
            Địa chỉ giao hàng
            <textarea
              rows={3}
              value={form.address}
              onChange={handleChange('address')}
              required
            />
          </label>
          <label>
            Ghi chú
            <textarea
              rows={3}
              value={form.note}
              onChange={handleChange('note')}
              placeholder="Giao giờ hành chính, gọi trước khi giao..."
            />
          </label>

          <div className="checkout-method">
            <span>Phương thức thanh toán</span>
            <div className="checkout-method__pill">COD</div>
          </div>

          <button type="submit" disabled={!hasItems || !hasSelection || loading}>
            {loading ? 'Đang đặt hàng...' : 'Xác nhận đặt hàng'}
          </button>
        </form>

        <aside className="cart-summary">
          <h3>Đơn hàng</h3>
          <div className="cart-summary__row">
            <span>Số lượng</span>
            <span>{summary.totalItems}</span>
          </div>
          <div className="cart-summary__row">
            <span>Tạm tính</span>
            <span>{formatMoney(summary.subtotal)}đ</span>
          </div>
          <div className="cart-summary__row">
            <span>Phí vận chuyển</span>
            <span>{formatMoney(summary.shippingFee)}đ</span>
          </div>
          <div className="cart-summary__row cart-summary__total">
            <span>Tổng thanh toán</span>
            <span>{formatMoney(summary.total)}đ</span>
          </div>
          {!hasItems || !hasSelection ? (
            <p className="checkout-empty">
              Vui lòng chọn sản phẩm trước khi thanh toán.
            </p>
          ) : null}
        </aside>
      </div>
    </AppLayout>
  )
}

export default Checkout
