import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { message } from 'antd'
import AppLayout from '../components/layout/AppLayout'
import {
  clearCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '../store/cartSlice'

const formatMoney = (value) => {
  if (value === null || value === undefined) return '---'
  const number = Number(value)
  if (Number.isNaN(number)) return '---'
  return number.toLocaleString('vi-VN')
}

function Cart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, subtotal, totalItems, loading, error } = useSelector(
    (state) => state.cart,
  )
  const [selectedIds, setSelectedIds] = useState([])

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((id) => items.some((item) => item.id === id)),
    )
  }, [items])

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  const hasItems = items.length > 0

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(item.id)),
    [items, selectedIds],
  )

  const hasSelection = selectedItems.length > 0

  const summary = useMemo(() => {
    if (!hasSelection) {
      return {
        subtotal: 0,
        totalItems: 0,
      }
    }

    const nextSubtotal = selectedItems.reduce(
      (sum, item) => sum + Number(item.totalPrice || 0),
      0,
    )
    const nextTotal = selectedItems.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0,
    )

    return {
      subtotal: nextSubtotal,
      totalItems: nextTotal,
    }
  }, [hasSelection, selectedItems])

  const toggleSelect = (itemId) => {
    setSelectedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    )
  }

  return (
    <AppLayout className="cart-page">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Giỏ hàng</p>
          <h2>Giỏ hàng của bạn</h2>
          <p className="cart-subtitle">
            Kiểm tra sản phẩm trước khi thanh toán.
          </p>
        </div>
        <Link className="products-cta" to="/products">
          Tiếp tục mua sắm
        </Link>
      </div>

      <div className="cart-grid">
        <section className="cart-list">
          {loading ? (
            <p className="products-status">Đang tải giỏ hàng...</p>
          ) : null}
          {!loading && !hasItems ? (
            <div className="cart-empty">
              <p>Giỏ hàng đang trống.</p>
              <Link to="/products">Khám phá sản phẩm</Link>
            </div>
          ) : null}
          {!loading && hasItems
            ? items.map((item) => (
                <div key={item.id} className="cart-item">
                  <label className="cart-item__check">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                    />
                    <span />
                  </label>
                  <div className="cart-item__media">
                    <img
                      src={
                        item.product?.images?.[0]?.imageUrl ||
                        'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?q=80&w=600&auto=format&fit=crop'
                      }
                      alt={item.product?.name}
                    />
                  </div>
                  <div className="cart-item__info">
                    <h3>{item.product?.name}</h3>
                    <p className="cart-item__meta">
                      {item.product?.Category?.name || 'Gia dụng'} •{' '}
                      {item.product?.Brand?.name || 'Thương hiệu'}
                    </p>
                    <div className="cart-item__actions">
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateCartItem({
                                itemId: item.id,
                                quantity: item.quantity - 1,
                              }),
                            )
                          }
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateCartItem({
                                itemId: item.id,
                                quantity: item.quantity + 1,
                              }),
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() => dispatch(removeCartItem(item.id))}
                        title="Xoa san pham"
                        aria-label="Xoa san pham"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  <div className="cart-item__price">
                    <p>{formatMoney(item.unitPrice)}đ</p>
                    <span>{formatMoney(item.totalPrice)}đ</span>
                  </div>
                </div>
              ))
            : null}
        </section>

        <aside className="cart-summary">
          <h3>Tóm tắt</h3>
          <div className="cart-summary__row">
            <span>Tổng sản phẩm</span>
            <span>{summary.totalItems}</span>
          </div>
          <div className="cart-summary__row">
            <span>Tạm tính</span>
            <span>{formatMoney(summary.subtotal)}đ</span>
          </div>
          <div className="cart-summary__row cart-summary__total">
            <span>Thành tiền</span>
            <span>{formatMoney(summary.subtotal)}đ</span>
          </div>
          <div className="cart-summary__actions">
            <button
              type="button"
              onClick={() =>
                navigate('/checkout', {
                  state: { itemIds: selectedIds },
                })
              }
              disabled={!hasItems || !hasSelection}
            >
              Thanh toán COD
            </button>
            <button
              type="button"
              className="ghost"
              onClick={() => dispatch(clearCart())}
              disabled={!hasItems}
            >
              Xóa giỏ hàng
            </button>
          </div>
        </aside>
      </div>
    </AppLayout>
  )
}

export default Cart
