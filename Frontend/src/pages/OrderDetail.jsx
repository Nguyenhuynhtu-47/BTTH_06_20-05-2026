import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { message } from 'antd'
import AppLayout from '../components/layout/AppLayout'
import { cancelOrder, fetchOrderDetail } from '../store/orderSlice'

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

function OrderDetail() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { id } = useParams()
  const { current, loading, error } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchOrderDetail(id))
  }, [dispatch, id])

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  const order = current

  const history = useMemo(() => {
    if (!order?.history) return []
    return [...order.history].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    )
  }, [order])

  const canCancel = useMemo(() => {
    if (!order) return false
    const createdAt = new Date(order.createdAt)
    const deadline = new Date(createdAt.getTime() + 30 * 60 * 1000)
    const now = new Date()

    if (order.status === 'PREPARING') return true
    if (['NEW', 'CONFIRMED'].includes(order.status) && now <= deadline) {
      return true
    }
    return false
  }, [order])

  const handleCancel = async () => {
    const result = await dispatch(cancelOrder(id))
    if (cancelOrder.fulfilled.match(result)) {
      message.success('Đã cập nhật trạng thái đơn hàng.')
    }
  }

  if (loading && !order) {
    return (
      <AppLayout className="orders-page">
        <p className="products-status">Đang tải đơn hàng...</p>
      </AppLayout>
    )
  }

  if (!order) {
    return (
      <AppLayout className="orders-page">
        <div className="cart-empty">
          <p>Không tìm thấy đơn hàng.</p>
          <Link to="/orders">Quay lại đơn hàng</Link>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout className="orders-page">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Đơn hàng</p>
          <h2>Chi tiết đơn #{order.orderNumber}</h2>
          <p className="cart-subtitle">{statusLabel(order.status)}</p>
        </div>
        <button
          type="button"
          className="products-cta"
          onClick={() => navigate('/orders')}
        >
          Quay lại
        </button>
      </div>

      <div className="order-detail-grid">
        <section className="order-detail">
          <h3>Thông tin giao hàng</h3>
          <div className="order-detail__block">
            <p>{order.customerName}</p>
            <p>{order.phone}</p>
            <p>{order.address}</p>
          </div>

          <h3>Sản phẩm</h3>
          <div className="order-items">
            {order.items?.map((item) => (
              <div key={item.id} className="order-item">
                <div className="order-item__media">
                  <img
                    src={
                      item.Product?.images?.[0]?.imageUrl ||
                      'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?q=80&w=600&auto=format&fit=crop'
                    }
                    alt={item.productName}
                  />
                </div>
                <div>
                  <h4>{item.productName}</h4>
                  <p className="order-item__meta">
                    {item.Product?.Category?.name || 'Gia dụng'} •{' '}
                    {item.Product?.Brand?.name || 'Thương hiệu'}
                  </p>
                  <p className="order-item__qty">Số lượng: {item.quantity}</p>
                </div>
                <div className="order-item__price">
                  {formatMoney(item.totalPrice)}đ
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="cart-summary">
          <h3>Tóm tắt đơn hàng</h3>
          <div className="cart-summary__row">
            <span>Tạm tính</span>
            <span>{formatMoney(order.subtotal)}đ</span>
          </div>
          <div className="cart-summary__row">
            <span>Phí vận chuyển</span>
            <span>{formatMoney(order.shippingFee)}đ</span>
          </div>
          <div className="cart-summary__row cart-summary__total">
            <span>Tổng thanh toán</span>
            <span>{formatMoney(order.totalAmount)}đ</span>
          </div>
          <div className="order-actions">
            <button
              type="button"
              onClick={handleCancel}
              disabled={!canCancel}
            >
              {order.status === 'PREPARING'
                ? 'Gửi yêu cầu hủy'
                : 'Hủy đơn hàng'}
            </button>
          </div>
        </aside>
      </div>

      <section className="order-history">
        <h3>Trạng thái đơn hàng</h3>
        <div className="order-history__list">
          {history.length
            ? history.map((entry) => (
                <div key={entry.id} className="order-history__item">
                  <div>
                    <p className="order-history__status">
                      {statusLabel(entry.status)}
                    </p>
                    <p className="order-history__note">
                      {entry.note || 'Cập nhật trạng thái.'}
                    </p>
                  </div>
                  <span>
                    {new Date(entry.createdAt).toLocaleString('vi-VN')}
                  </span>
                </div>
              ))
            : null}
        </div>
      </section>
    </AppLayout>
  )
}

export default OrderDetail
