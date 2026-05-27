import { Link } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useState } from 'react'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../components/context/AuthContext'
import apiClient from '../utils/apiClient'

const formatMoney = (value) => {
  if (value === null || value === undefined) return '---'
  const number = Number(value)
  if (Number.isNaN(number)) return '---'
  return number.toLocaleString('vi-VN')
}

const fallbackImage =
  'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?q=80&w=800&auto=format&fit=crop'

function Home() {
  const { profile, user, loading } = useAuth()
  const [products, setProducts] = useState([])
  const [topSellers, setTopSellers] = useState({
    items: [],
    total: 0,
    page: 1,
    limit: 5,
    loading: false,
  })
  const [mostViewed, setMostViewed] = useState({
    items: [],
    total: 0,
    page: 1,
    limit: 5,
    loading: false,
  })

  useEffect(() => {
    let mounted = true
    const fetchProducts = async () => {
      try {
        const response = await apiClient.get('/api/products', {
          params: { limit: 12 },
        })
        const items = response.data?.data?.items || []
        if (mounted) {
          setProducts(items)
        }
      } catch (error) {
        if (mounted) {
          setProducts([])
        }
      }
    }

    fetchProducts()
    return () => {
      mounted = false
    }
  }, [])

  const fetchHighlight = useCallback(async (endpoint, page, limit, setter) => {
    setter((prev) => ({ ...prev, loading: true }))
    try {
      const response = await apiClient.get(endpoint, {
        params: { page, limit },
      })
      const data = response.data?.data || {}
      setter({
        items: data.items || [],
        total: Number(data.total || 0),
        page: Number(data.page || page),
        limit: Number(data.limit || limit),
        loading: false,
      })
    } catch (error) {
      setter((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  useEffect(() => {
    fetchHighlight('/api/products/top-sellers', 1, 5, setTopSellers)
    fetchHighlight('/api/products/most-viewed', 1, 5, setMostViewed)
  }, [fetchHighlight])

  const newestProducts = useMemo(() => products.slice(0, 3), [products])

  const getTotalPages = (state) =>
    Math.max(1, Math.ceil(state.total / state.limit))

  const getPageNumbers = (state) => {
    const totalPages = getTotalPages(state)
    const maxButtons = 4
    if (totalPages <= maxButtons) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const start = Math.max(1, state.page - 1)
    const end = Math.min(totalPages, start + maxButtons - 1)
    return Array.from({ length: end - start + 1 }, (_, index) => start + index)
  }

  const handleHighlightPage = (state, setter, direction) => {
    const totalPages = getTotalPages(state)
    const nextPage = Math.min(totalPages, Math.max(1, state.page + direction))
    if (nextPage === state.page) return
    const endpoint =
      setter === setTopSellers
        ? '/api/products/top-sellers'
        : '/api/products/most-viewed'
    fetchHighlight(endpoint, nextPage, state.limit, setter)
  }

  const nav = (
    <nav className="home-nav">
      <a className="home-nav__link" href="#promo">
        Khuyến mãi
      </a>
      <a className="home-nav__link" href="#new">
        Mới nhất
      </a>
      <a className="home-nav__link" href="#best">
        Bán chạy
      </a>
      <a className="home-nav__link" href="#view">
        Xem nhiều
      </a>
    </nav>
  )

  return (
    <AppLayout className="home-page" nav={nav}>
      <div className="home-main">
        <section
          id="promo"
          className="home-hero grid gap-6 rounded-3xl bg-white/80 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)] md:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-ember">
              Ưu đãi giảm 20% ngày 25/5 sale
            </p>
            <h2 className="text-3xl font-semibold md:text-4xl">
              Gia dụng hiện đại cho căn bếp gọn gàng.
            </h2>
            <p className="text-base text-black/60">
              Mỗi tháng chọn lọc 1 dòng sản phẩm nổi bật. Mua combo thành viên
              để nhận điểm tích lũy x2.
            </p>
            <div className="flex flex-wrap gap-3">
              <button className="home-cta rounded-full bg-ember px-6 py-3 text-sm font-semibold text-white">
                Mua combo
              </button>
              <Link
                className="home-cta-alt rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-black/70"
                to="/profile"
              >
                Xem hồ sơ
              </Link>
            </div>
          </div>
          <div className="home-member rounded-2xl border border-black/5 bg-gradient-to-br from-ember/10 via-white to-mist p-6">
            <div className="space-y-3 text-sm">
              <p className="text-xs uppercase tracking-[0.3em] text-black/40">
                Quyền lợi thành viên
              </p>
              <p className="text-base font-semibold">
                Mua sớm sản phẩm mới vào mỗi thứ Sáu.
              </p>
              <p className="text-black/60">
                Tích điểm x2, miễn phí giao hàng từ 500.000đ, nhận combo độc quyền.
              </p>
              <Link
                className="home-member__link inline-flex items-center gap-2 text-sm font-semibold text-ember"
                to="/profile"
              >
                Xem chi tiết thành viên
              </Link>
            </div>
          </div>
        </section>

        <section id="new" className="home-section">
          <div className="home-section__header">
            <div>
              <p className="eyebrow">Mới nhất</p>
              <h3>Sản phẩm mới nhất</h3>
            </div>
            <Link className="products-cta" to="/products">
              Xem tất cả
            </Link>
          </div>
          <div className="home-list">
            {newestProducts.length ? (
              newestProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="home-product flex items-start justify-between gap-4 rounded-2xl border border-black/5 bg-white p-4"
                >
                  <div className="home-product__image">
                    <img
                      src={product.images?.[0]?.imageUrl || fallbackImage}
                      alt={product.name}
                    />
                  </div>
                  <div className="home-product__content">
                    <p className="text-xs uppercase tracking-[0.2em] text-ember">
                      {product.Category?.name || 'Sản phẩm'}
                    </p>
                    <h4 className="text-lg font-semibold">{product.name}</h4>
                    <p className="text-sm text-black/60">
                      {product.description || 'Gia dụng chính hãng.'}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-ember">
                    {formatMoney(product.salePrice || product.price)}đ
                  </span>
                </Link>
              ))
            ) : (
              <div className="home-product flex items-center justify-between gap-4 rounded-2xl border border-black/5 bg-white p-4">
                <p className="text-sm text-black/60">
                  Chưa có sản phẩm mới.
                </p>
                <Link className="text-sm font-semibold text-ember" to="/products">
                  Xem tất cả
                </Link>
              </div>
            )}
          </div>
        </section>

        <section id="best" className="home-section">
          <div className="home-section__header">
            <div>
              <p className="eyebrow">Bán chạy</p>
              <h3>Sản phẩm bán chạy nhất</h3>
            </div>
            <Link className="products-cta" to="/products">
              Xem tất cả
            </Link>
          </div>
          <div className="home-horizontal">
            <div className="home-horizontal__row">
              {topSellers.items.length ? (
                topSellers.items.map((product) => (
                  <Link
                    key={product.id}
                    to={`/products/${product.id}`}
                    className="home-horizontal__card"
                  >
                    <div className="home-horizontal__image">
                      <img
                        src={product.images?.[0]?.imageUrl || fallbackImage}
                        alt={product.name}
                      />
                    </div>
                    <div className="home-horizontal__content">
                      <p className="home-horizontal__meta">
                        {product.Category?.name || 'Sản phẩm'}
                      </p>
                      <h4>{product.name}</h4>
                      <p className="home-horizontal__sub">Đã bán {product.sold || 0}</p>
                    </div>
                    <span className="home-horizontal__price">
                      {formatMoney(product.salePrice || product.price)}đ
                    </span>
                  </Link>
                ))
              ) : (
                <div className="home-horizontal__empty">
                  Chưa có sản phẩm bán chạy.
                </div>
              )}
            </div>
            <div className="pagination pagination--compact">
              <button
                type="button"
                onClick={() =>
                  handleHighlightPage(topSellers, setTopSellers, -1)
                }
                disabled={topSellers.loading || topSellers.page <= 1}
              >
                Trước
              </button>
              {getPageNumbers(topSellers).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={pageNumber === topSellers.page ? 'is-active' : ''}
                  onClick={() =>
                    fetchHighlight(
                      '/api/products/top-sellers',
                      pageNumber,
                      topSellers.limit,
                      setTopSellers,
                    )
                  }
                  disabled={topSellers.loading}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleHighlightPage(topSellers, setTopSellers, 1)}
                disabled={
                  topSellers.loading ||
                  topSellers.page >= getTotalPages(topSellers)
                }
              >
                Sau
              </button>
            </div>
          </div>
        </section>

        <section id="view" className="home-section">
          <div className="home-section__header">
            <div>
              <p className="eyebrow">Xem nhiều</p>
              <h3>Sản phẩm xem nhiều nhất</h3>
            </div>
            <Link className="products-cta" to="/products">
              Xem tất cả
            </Link>
          </div>
          <div className="home-horizontal">
            <div className="home-horizontal__row">
              {mostViewed.items.length ? (
                mostViewed.items.map((product) => (
                  <Link
                    key={product.id}
                    to={`/products/${product.id}`}
                    className="home-horizontal__card"
                  >
                    <div className="home-horizontal__image">
                      <img
                        src={product.images?.[0]?.imageUrl || fallbackImage}
                        alt={product.name}
                      />
                    </div>
                    <div className="home-horizontal__content">
                      <p className="home-horizontal__meta">
                        {product.Category?.name || 'Sản phẩm'}
                      </p>
                      <h4>{product.name}</h4>
                      <p className="home-horizontal__sub">
                        Lượt xem {product.viewCount || 0}
                      </p>
                    </div>
                    <span className="home-horizontal__price">
                      {formatMoney(product.salePrice || product.price)}đ
                    </span>
                  </Link>
                ))
              ) : (
                <div className="home-horizontal__empty">
                  Chưa có sản phẩm xem nhiều.
                </div>
              )}
            </div>
            <div className="pagination pagination--compact">
              <button
                type="button"
                onClick={() =>
                  handleHighlightPage(mostViewed, setMostViewed, -1)
                }
                disabled={mostViewed.loading || mostViewed.page <= 1}
              >
                Trước
              </button>
              {getPageNumbers(mostViewed).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={pageNumber === mostViewed.page ? 'is-active' : ''}
                  onClick={() =>
                    fetchHighlight(
                      '/api/products/most-viewed',
                      pageNumber,
                      mostViewed.limit,
                      setMostViewed,
                    )
                  }
                  disabled={mostViewed.loading}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleHighlightPage(mostViewed, setMostViewed, 1)}
                disabled={
                  mostViewed.loading ||
                  mostViewed.page >= getTotalPages(mostViewed)
                }
              >
                Sau
              </button>
            </div>
          </div>
        </section>

      </div>
    </AppLayout>
  )
}

export default Home
