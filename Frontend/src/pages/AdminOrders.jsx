import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { message } from 'antd'
import AppLayout from '../components/layout/AppLayout'
import {
  fetchAdminOrders,
  updateAdminOrderStatus,
} from '../store/orderSlice'

const formatMoney = (value) => {
  if (value === null || value === undefined) return '---'
  const number = Number(value)
  if (Number.isNaN(number)) return '---'
  return number.toLocaleString('vi-VN')
}

const statusLabel = (status) => {
  switch (status) {
    case 'NEW':
      return 'Đơn hàng mới'
    case 'CONFIRMED':
      return 'Đã xác nhận'
    case 'PREPARING':
      return 'Shop đang chuẩn bị'
    case 'SHIPPING':
      return 'Đang giao hàng'
    case 'DELIVERED':
      return 'Đã giao thành công'
    case 'CANCEL_REQUESTED':
      return 'Đã gửi yêu cầu hủy'
    case 'CANCELED':
      return 'Đã hủy'
    default:
      return 'Đang xử lý'
  }
}

const statusOptions = [
  { value: 'CONFIRMED', label: 'Xác nhận đơn' },
  { value: 'PREPARING', label: 'Shop đang chuẩn bị' },
  { value: 'SHIPPING', label: 'Đang giao hàng' },
  { value: 'DELIVERED', label: 'Đã giao thành công' },
]

const cancelRequestActions = [
  { value: 'CANCELED', label: 'Xác nhận hủy' },
]

function AdminOrders() {
  const dispatch = useDispatch()
  const { adminList, adminLoading, error } = useSelector(
    (state) => state.orders,
  )
  const [pending, setPending] = useState({})

  useEffect(() => {
    dispatch(fetchAdminOrders())
  }, [dispatch])

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  const rows = useMemo(() => adminList || [], [adminList])

  const handleStatusChange = async (orderId, status) => {
    setPending((prev) => ({ ...prev, [orderId]: true }))
    const result = await dispatch(updateAdminOrderStatus({ orderId, status }))
    if (updateAdminOrderStatus.fulfilled.match(result)) {
      message.success('Da cap nhat trang thai don hang.')
    }
    setPending((prev) => ({ ...prev, [orderId]: false }))
  }

  return (
    <AppLayout className="orders-page">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Quản lý đơn hàng</h2>
          <p className="cart-subtitle">
            Xác nhận đơn và cập nhật trạng thái giao hàng.
          </p>
        </div>
      </div>

      <section className="orders-list">
        {adminLoading ? (
          <p className="products-status">Đang tải đơn hàng...</p>
        ) : null}
        {!adminLoading && !rows.length ? (
          <div className="cart-empty">
            <p>Chưa có đơn hàng nào.</p>
          </div>
        ) : null}
        {!adminLoading && rows.length
          ? rows.map((order) => (
              <div key={order.id} className="order-card admin-order">
                <div>
                  <p className="order-card__number">#{order.orderNumber}</p>
                  <p className="order-card__status">{statusLabel(order.status)}</p>
                  <p className="order-card__meta">
                    {order.User?.fullName || order.User?.email || 'Khach hang'}
                  </p>
                </div>
                <div>
                  <p className="order-card__meta">
                    {new Date(order.createdAt).toLocaleString('vi-VN')}
                  </p>
                  <p className="order-card__total">
                    {formatMoney(order.totalAmount)}đ
                  </p>
                  <div className="admin-order__actions">
                    {(order.status === 'CANCEL_REQUESTED'
                      ? cancelRequestActions
                      : statusOptions
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleStatusChange(order.id, option.value)}
                        disabled={
                          pending[order.id] ||
                          order.status === option.value ||
                          ['CANCELED', 'DELIVERED'].includes(order.status)
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))
          : null}
      </section>
    </AppLayout>
  )
}

export default AdminOrders
