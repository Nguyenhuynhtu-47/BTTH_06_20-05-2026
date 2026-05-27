import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { message } from 'antd'
import AppLayout from '../components/layout/AppLayout'
import { fetchOrders } from '../store/orderSlice'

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

function Orders() {
  const dispatch = useDispatch()
  const { list, loading, error } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchOrders())
  }, [dispatch])

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  return (
    <AppLayout className="orders-page">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Đơn hàng</p>
          <h2>Lịch sử mua hàng</h2>
          <p className="cart-subtitle">
            Theo dõi trạng thái và lịch sử đặt hàng của bạn.
          </p>
        </div>
        <Link className="products-cta" to="/products">
          Mua thêm sản phẩm
        </Link>
      </div>

      <section className="orders-list">
        {loading ? <p className="products-status">Đang tải đơn hàng...</p> : null}
        {!loading && !list.length ? (
          <div className="cart-empty">
            <p>Bạn chưa có đơn hàng nào.</p>
            <Link to="/products">Khám phá sản phẩm</Link>
          </div>
        ) : null}
        {!loading && list.length
          ? list.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="order-card"
              >
                <div>
                  <p className="order-card__number">#{order.orderNumber}</p>
                  <p className="order-card__status">{statusLabel(order.status)}</p>
                </div>
                <div>
                  <p className="order-card__meta">
                    {new Date(order.createdAt).toLocaleString('vi-VN')}
                  </p>
                  <p className="order-card__total">
                    {formatMoney(order.totalAmount)}đ
                  </p>
                </div>
              </Link>
            ))
          : null}
      </section>
    </AppLayout>
  )
}

export default Orders
