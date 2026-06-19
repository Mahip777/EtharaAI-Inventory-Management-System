import { useState, useEffect, useCallback } from 'react'
import Modal from '../components/Modal'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products'

const emptyForm = { name: '', sku: '', description: '', price: '', quantity_in_stock: '' }

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')
  const [search, setSearch]     = useState('')

  // Modal state
  const [showModal, setShowModal]       = useState(false)
  const [modalMode, setModalMode]       = useState('add') // 'add' | 'edit'
  const [form, setForm]                 = useState(emptyForm)
  const [formErrors, setFormErrors]     = useState({})
  const [saving, setSaving]             = useState(false)
  const [editingId, setEditingId]       = useState(null)

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]         = useState(false)

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getProducts()
      setProducts(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  // Auto-dismiss success
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  // ── Form Validation ──
  function validate() {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required.'
    if (!form.sku.trim() && modalMode === 'add') errs.sku = 'SKU is required.'
    if (form.price === '' || isNaN(form.price) || parseFloat(form.price) < 0)
      errs.price = 'Enter a valid price (≥ 0).'
    if (form.quantity_in_stock !== '' && (isNaN(form.quantity_in_stock) || parseInt(form.quantity_in_stock) < 0))
      errs.quantity_in_stock = 'Quantity must be ≥ 0.'
    setFormErrors(errs)
    return Object.keys(errs).length === 0
  }

  // ── Open modals ──
  function openAdd() {
    setModalMode('add')
    setForm(emptyForm)
    setFormErrors({})
    setEditingId(null)
    setShowModal(true)
  }

  function openEdit(product) {
    setModalMode('edit')
    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description || '',
      price: String(product.price),
      quantity_in_stock: String(product.quantity_in_stock),
    })
    setFormErrors({})
    setEditingId(product.id)
    setShowModal(true)
  }

  // ── Submit ──
  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: parseFloat(form.price),
        quantity_in_stock: form.quantity_in_stock === '' ? 0 : parseInt(form.quantity_in_stock),
      }

      if (modalMode === 'add') {
        payload.sku = form.sku.trim()
        await createProduct(payload)
        setSuccess('Product created successfully.')
      } else {
        await updateProduct(editingId, payload)
        setSuccess('Product updated successfully.')
      }

      setShowModal(false)
      fetchProducts()
    } catch (err) {
      setFormErrors({ _server: err.message || 'Something went wrong.' })
    } finally {
      setSaving(false)
    }
  }

  // ── Delete ──
  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      setSuccess('Product deleted successfully.')
      setDeleteTarget(null)
      fetchProducts()
    } catch (err) {
      setError(err.message || 'Failed to delete product.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  // ── Filtered list ──
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  )

  function getStockBadge(qty) {
    if (qty === 0) return <span className="badge badge-red">Out of Stock</span>
    if (qty <= 10)  return <span className="badge badge-orange">Low Stock</span>
    return <span className="badge badge-green">In Stock</span>
  }

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Products</h2>
            <p>Manage your product inventory.</p>
          </div>
          <button id="add-product-btn" className="btn btn-primary" onClick={openAdd}>
            + Add Product
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Search */}
      <div style={{ marginBottom: '20px' }}>
        <div className="search-bar">
          <span>🔍</span>
          <input
            id="product-search"
            type="text"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Product Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={6}><div className="spinner" /></td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📦</div>
                      <h4>{search ? 'No matching products' : 'No products yet'}</h4>
                      <p>{search ? 'Try a different search term.' : 'Add your first product to get started.'}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      {p.description && (
                        <div className="td-secondary" style={{ marginTop: '2px', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.description}
                        </div>
                      )}
                    </td>
                    <td><span className="td-mono">{p.sku}</span></td>
                    <td style={{ fontWeight: 600 }}>${parseFloat(p.price).toFixed(2)}</td>
                    <td className={p.quantity_in_stock === 0 ? 'no-stock' : p.quantity_in_stock <= 10 ? 'low-stock' : ''}>
                      {p.quantity_in_stock}
                    </td>
                    <td>{getStockBadge(p.quantity_in_stock)}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal
          title={modalMode === 'add' ? 'Add Product' : 'Edit Product'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : modalMode === 'add' ? 'Create Product' : 'Update Product'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            {formErrors._server && <div className="alert alert-error">{formErrors._server}</div>}

            <div className="form-group">
              <label htmlFor="product-name">Name</label>
              <input
                id="product-name"
                type="text"
                placeholder="Product name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {formErrors.name && <span className="form-error">{formErrors.name}</span>}
            </div>

            {modalMode === 'add' && (
              <div className="form-group">
                <label htmlFor="product-sku">SKU</label>
                <input
                  id="product-sku"
                  type="text"
                  placeholder="e.g. WIDGET-001"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
                {formErrors.sku && <span className="form-error">{formErrors.sku}</span>}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="product-desc">Description</label>
              <textarea
                id="product-desc"
                rows={3}
                placeholder="Optional description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="product-price">Price ($)</label>
                <input
                  id="product-price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                {formErrors.price && <span className="form-error">{formErrors.price}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="product-qty">Quantity in Stock</label>
                <input
                  id="product-qty"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.quantity_in_stock}
                  onChange={(e) => setForm({ ...form, quantity_in_stock: e.target.value })}
                />
                {formErrors.quantity_in_stock && <span className="form-error">{formErrors.quantity_in_stock}</span>}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <Modal
          title="Delete Product"
          onClose={() => setDeleteTarget(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete Product'}
              </button>
            </>
          }
        >
          <p className="confirm-text">
            Are you sure you want to delete <span className="confirm-highlight">{deleteTarget.name}</span> (SKU: {deleteTarget.sku})?
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  )
}
