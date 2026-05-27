import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { message } from 'antd'
import { useDispatch } from 'react-redux'
import AppLayout from '../components/layout/AppLayout'
import apiClient from '../utils/apiClient'
import { addToCart } from '../store/cartSlice'

const fallbackImage =
  'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?q=80&w=1200&auto=format&fit=crop'

const formatMoney = (value) => {
  if (value === null || value === undefined) return '---'
  const number = Number(value)
  if (Number.isNaN(number)) return '---'
  return number.toLocaleString('vi-VN')
}

function ProductDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    let mounted = true
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await apiClient.get(`/api/products/${id}`)
        const detail = response.data?.data?.product || null
        const similarItems = response.data?.data?.similarProducts || []

        if (mounted) {
          setProduct(detail)
          setSimilar(similarItems)
          setActiveIndex(0)
          setQty(1)
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              'Không thể tải chi tiết sản phẩm.',
          )
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    fetchProduct()
    return () => {
      mounted = false
    }
  }, [id])

  const images = useMemo(() => {
    if (!product) return []
    const list = product.images || []
    if (list.length) return list
    return [{ id: 'fallback', imageUrl: fallbackImage }]
  }, [product])

  const activeImage = images[activeIndex] || images[0]
  const maxQty = product?.stock || 0

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % images.length)
  }

  const handleDecrease = () => {
    setQty((prev) => Math.max(1, prev - 1))
  }

  const handleIncrease = () => {
    setQty((prev) => Math.min(maxQty || 1, prev + 1))
  }

  const handleAddToCart = async () => {
    if (!product) return
    const result = await dispatch(
      addToCart({ productId: product.id, quantity: qty }),
    )
    if (addToCart.fulfilled.match(result)) {
      message.success('Đã thêm vào giỏ hàng.')
      return true
    } else {
      message.error(result.payload || 'Không thể thêm vào giỏ hàng.')
      return false
    }
  }

  const handleBuyNow = async () => {
    const ok = await handleAddToCart()
    if (ok) {
      navigate('/cart')
    }
  }

  if (loading) {
    return (
      <AppLayout className="product-detail-page">
        <p className="products-status">Đang tải chi tiết sản phẩm...</p>
      </AppLayout>
    )
  }

  if (error) {
    return (
      <AppLayout className="product-detail-page">
        <p className="products-status is-error">{error}</p>
      </AppLayout>
    )
  }

  if (!product) {
    return (
      <AppLayout className="product-detail-page">
        <p className="products-status">Không tìm thấy sản phẩm.</p>
      </AppLayout>
    )
  }

  return (
    <AppLayout className="product-detail-page">
      <div className="product-detail__header">
        <div>
          <p className="eyebrow">Chi tiết sản phẩm</p>
          <h2>{product.name}</h2>
          <p className="product-detail__meta">
            <span>{product.Category?.name || 'Gia dụng'}</span>
            <span>{product.Brand?.name || 'Thương hiệu'}</span>
          </p>
        </div>
        <Link className="products-cta" to="/products">
          Quay lại danh sách
        </Link>
      </div>

      <div className="product-detail__grid">
        <div className="product-gallery">
          <div className="product-gallery__main">
            <img src={activeImage?.imageUrl} alt={product.name} />
            {images.length > 1 ? (
              <div className="product-gallery__controls">
                <button type="button" onClick={handlePrev}>
                  ‹
                </button>
                <button type="button" onClick={handleNext}>
                  ›
                </button>
              </div>
            ) : null}
          </div>
          <div className="product-gallery__thumbs">
            {images.map((img, index) => (
              <button
                key={img.id}
                type="button"
                className={
                  index === activeIndex ? 'thumb is-active' : 'thumb'
                }
                onClick={() => setActiveIndex(index)}
              >
                <img src={img.imageUrl} alt={product.name} />
              </button>
            ))}
          </div>
        </div>

        <div className="product-detail__info">
          <p className="product-detail__price">
            {product.salePrice ? (
              <>
                <span className="price-sale">
                  {formatMoney(product.salePrice)}đ
                </span>
                <span className="price-original">
                  {formatMoney(product.price)}đ
                </span>
              </>
            ) : (
              <span className="price-sale">{formatMoney(product.price)}đ</span>
            )}
          </p>
          <p className="product-detail__desc">
            {product.description || 'Chưa có mô tả sản phẩm.'}
          </p>
          <div className="product-detail__stats">
            <div>
              <p className="label">Hàng tồn</p>
              <p>{product.stock}</p>
            </div>
            <div>
              <p className="label">Đã bán</p>
              <p>{product.sold}</p>
            </div>
            <div>
              <p className="label">Trạng thái</p>
              <p>{product.stock > 0 ? 'Còn hàng' : 'Hết hàng'}</p>
            </div>
          </div>

          <div className="product-detail__qty">
            <p className="label">Số lượng</p>
            <div className="qty-control">
              <button type="button" onClick={handleDecrease}>
                -
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={handleIncrease}
                disabled={product.stock === 0 || qty >= maxQty}
              >
                +
              </button>
            </div>
            <p className="qty-hint">
              {product.stock > 0
                ? `Tối đa ${product.stock} sản phẩm.`
                : 'Sản phẩm tạm hết hàng.'}
            </p>
          </div>

          <div className="product-detail__actions">
            <button
              className="product-detail__primary"
              type="button"
              disabled={product.stock === 0}
              onClick={handleBuyNow}
            >
              Đặt mua ngay
            </button>
            <button
              className="product-detail__secondary"
              type="button"
              onClick={handleAddToCart}
            >
              Thêm vào giỏ
            </button>
          </div>
        </div>
      </div>

      <section className="product-similar">
        <div className="product-similar__header">
          <h3>Sản phẩm tương tự</h3>
          <Link to="/products">Xem tất cả</Link>
        </div>
        <div className="product-similar__grid">
          {similar.length ? (
            similar.map((item) => (
              <Link
                key={item.id}
                to={`/products/${item.id}`}
                className="product-card"
              >
                <div className="product-card__image">
                  <img
                    src={
                      item.images?.[0]?.imageUrl ||
                      fallbackImage
                    }
                    alt={item.name}
                  />
                </div>
                <div className="product-card__body">
                  <div className="product-card__meta">
                    <span>{item.Category?.name || 'Gia dụng'}</span>
                    <span>{item.Brand?.name || 'Thương hiệu'}</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p className="product-card__price">
                    <span className="price-sale">
                      {formatMoney(item.salePrice || item.price)}đ
                    </span>
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <p className="products-status">Chưa có sản phẩm tương tự.</p>
          )}
        </div>
      </section>
    </AppLayout>
  )
}

export default ProductDetail
