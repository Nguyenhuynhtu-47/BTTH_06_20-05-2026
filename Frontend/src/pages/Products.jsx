import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import apiClient from '../utils/apiClient'

const fallbackImage =
  'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?q=80&w=1200&auto=format&fit=crop'

const formatMoney = (value) => {
  if (value === null || value === undefined) return '---'
  const number = Number(value)
  if (Number.isNaN(number)) return '---'
  return number.toLocaleString('vi-VN')
}

function Products() {
  const LIMIT = 12
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [activeCategoryId, setActiveCategoryId] = useState(0)
  const [activeBrandId, setActiveBrandId] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    const fetchCategories = async () => {
      try {
        const response = await apiClient.get('/api/categories')
        const items = response.data?.data || []
        if (mounted) {
          setCategories(items)
        }
      } catch (err) {
        if (mounted) {
          setCategories([])
        }
      }
    }

    fetchCategories()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true
    const fetchBrands = async () => {
      try {
        const response = await apiClient.get('/api/brands')
        const items = response.data?.data || []
        if (mounted) {
          setBrands(items)
        }
      } catch (err) {
        if (mounted) {
          setBrands([])
        }
      }
    }

    fetchBrands()
    return () => {
      mounted = false
    }
  }, [])

  const fetchProducts = useCallback(
    async (pageToLoad, { replace } = { replace: false }) => {
      const isFirstPage = pageToLoad === 1 || replace
      setLoading(true)

      try {
        setError('')
        const response = await apiClient.get('/api/products', {
          params: {
            page: pageToLoad,
            limit: LIMIT,
            categoryId: activeCategoryId || undefined,
            brandId: activeBrandId || undefined,
            search: searchTerm || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
          },
        })

        const data = response.data?.data || {}
        const items = data.items || []
        const totalItems = Number(data.total || 0)
        const currentPage = Number(data.page || pageToLoad)
        const currentLimit = Number(data.limit || LIMIT)

        setProducts(items)
        setTotal(totalItems)
        setPage(currentPage)
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Không thể tải danh sách sản phẩm.',
        )
      } finally {
        setLoading(false)
      }
    },
    [
      LIMIT,
      activeCategoryId,
      activeBrandId,
      searchTerm,
      minPrice,
      maxPrice,
    ],
  )

  useEffect(() => {
    setProducts([])
    setPage(1)
    fetchProducts(1, { replace: true })
  }, [
    fetchProducts,
    activeCategoryId,
    activeBrandId,
    searchTerm,
    minPrice,
    maxPrice,
  ])

  const totalPages = Math.max(1, Math.ceil(total / LIMIT))

  const handlePageChange = (nextPage) => {
    if (nextPage === page || nextPage < 1 || nextPage > totalPages) return
    fetchProducts(nextPage)
  }

  const pageNumbers = useMemo(() => {
    const maxButtons = 5
    const pages = []
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i)
      return pages
    }

    const start = Math.max(1, page - 2)
    const end = Math.min(totalPages, start + maxButtons - 1)
    for (let i = start; i <= end; i += 1) pages.push(i)
    return pages
  }, [page, totalPages])

  const content = useMemo(() => {
    if (loading) {
      return <p className="products-status">Đang tải sản phẩm...</p>
    }

    if (error && !products.length) {
      return <p className="products-status is-error">{error}</p>
    }

    if (!products.length) {
      return <p className="products-status">Chưa có sản phẩm nào.</p>
    }

    return (
      <div className="products-grid">
        {products.map((product) => {
          const cover = product.images?.[0]?.imageUrl || fallbackImage
          return (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="product-card"
            >
              <div className="product-card__image">
                <img src={cover} alt={product.name} />
              </div>
              <div className="product-card__body">
                <div className="product-card__meta">
                  <span>{product.Category?.name || 'Gia dụng'}</span>
                  <span>{product.Brand?.name || 'Thương hiệu'}</span>
                </div>
                <h3>{product.name}</h3>
                <p className="product-card__price">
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
                    <span className="price-sale">
                      {formatMoney(product.price)}đ
                    </span>
                  )}
                </p>
                <div className="product-card__stats">
                  <span>Tồn: {product.stock}</span>
                  <span>Đã bán: {product.sold}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    )
  }, [products, loading, error])

  return (
    <AppLayout className="products-page">
      <div className="products-header">
        <div>
          <p className="eyebrow">Bộ sưu tập</p>
          <h2>Danh sách sản phẩm gia dụng</h2>
          <p className="products-subtitle">
            Chọn sản phẩm phù hợp và xem chi tiết để đặt hàng.
          </p>
        </div>
        <Link className="products-cta" to="/home">
          Về trang chủ
        </Link>
      </div>
      <div className="products-filters">
        <div className="filter-search">
          <input
            type="search"
            placeholder="Tìm theo tên sản phẩm"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <button
          type="button"
          className="filter-pill filter-pill--ghost"
          onClick={() => {
            setSearchTerm('')
            setMinPrice('')
            setMaxPrice('')
            setActiveCategoryId(0)
            setActiveBrandId(0)
          }}
        >
          Xóa lọc
        </button>
        <button
          type="button"
          className={
            activeCategoryId === 0
              ? 'filter-pill is-active'
              : 'filter-pill'
          }
          onClick={() => setActiveCategoryId(0)}
        >
          Tất cả
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={
              activeCategoryId === category.id
                ? 'filter-pill is-active'
                : 'filter-pill'
            }
            onClick={() => setActiveCategoryId(category.id)}
          >
            {category.name}
          </button>
        ))}
        <div className="filter-select">
          <label htmlFor="brand-filter">Thương hiệu</label>
          <select
            id="brand-filter"
            value={activeBrandId}
            onChange={(event) => setActiveBrandId(Number(event.target.value))}
          >
            <option value={0}>Tất cả</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-range">
          <label>Khoảng giá</label>
          <div>
            <input
              type="number"
              min="0"
              placeholder="Tối thiểu"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
            <span>—</span>
            <input
              type="number"
              min="0"
              placeholder="Tối đa"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </div>
        </div>
      </div>
      {content}
      <div className="pagination">
        <button
          type="button"
          onClick={() => handlePageChange(page - 1)}
          disabled={loading || page <= 1}
        >
          Trước
        </button>
        {pageNumbers.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            className={pageNumber === page ? 'is-active' : ''}
            onClick={() => handlePageChange(pageNumber)}
            disabled={loading}
          >
            {pageNumber}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handlePageChange(page + 1)}
          disabled={loading || page >= totalPages}
        >
          Sau
        </button>
      </div>
    </AppLayout>
  )
}

export default Products
