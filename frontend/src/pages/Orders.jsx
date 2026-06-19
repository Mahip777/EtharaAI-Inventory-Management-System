import { useState, useEffect, useCallback } from 'react'
import Modal from '../components/Modal'
import { getOrders, createOrder, deleteOrder } from '../api/orders'
import { getProducts } from '../api/products'
import { getCustomers } from '../api/customers'

export default function Orders() {
  const [orders, setOrders]       = useState([])
  const [products, setProducts]   = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState('')
  const [search, setSearch]       = useState('')

  // Create order modal
  const [showCreate, setShowCreate] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: '' }])
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving]         = useState(false)

  // Order detail modal
  const [detailOrder, setDetailOrder] = useState(null)

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]         = useState(false)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [o, p, c] = await Promise.all([getOrders(), getProducts(), getCustomers()])
      setOrders(o)
      setProducts(p)
      setCustomers(c)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  // Auto-dismiss success
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  // ── Order Items management ──
  function addItem() {
    setOrderItems([...orderItems, { product_id: '', quantity: '' }])
  }

  function removeItem(index) {
    if (orderItems.length <= 1) return
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  function updateItem(index, field, value) {
    const updated = [...orderItems]
    updated[index] = { ...updated[index], [field]: value }
    setOrderItems(updated)
  }

  // ── Validation ──
  function validate() {
    const errs = {}
    if (!customerId) errs.customer = 'Select a customer.'
    const itemErrors = []
    orderItems.forEach((item, i) => {
      const ie = {}
      if (!item.product_id) ie.product_id = 'Select a product.'
      if (!item.quantity || parseInt(item.quantity) <= 0) ie.quantity = 'Enter a valid quantity.'
      if (Object.keys(ie).length) itemErrors[i] = ie
    })
    if (itemErrors.some(Boolean)) errs.items = itemErrors
    setFormErrors(errs)
    return Object.keys(errs).length === 0
  }

  // ── Create Order ──
  function openCreate() {
    setCustomerId('')
    setOrderItems([{ product_id: '', quantity: '' }])
    setFormErrors({})
    setShowCreate(true)
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      const payload = {
        customer_id: parseInt(customerId),
        items: orderItems.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
        })),
      }
      await createOrder(payload)
      setSuccess('Order created successfully.')
      setShowCreate(false)
      fetchData()
    } catch (err) {
      setFormErrors({ _server: err.message || 'Failed to create order.' })
    } finally {
      setSaving(false)
    }
  }

  // ── Delete Order ──
  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteOrder(deleteTarget.id)
      setSuccess('Order cancelled and stock restored.')
      setDeleteTarget(null)
      fetchData()
    } catch (err) {
      setError(err.message || 'Failed to cancel order.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  // ── Helpers ──
  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  function formatCurrency(amount) {
    return `$${parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // ── Filtered list ──
  const filteredOrders = orders.filter(o => {
    const term = search.toLowerCase()
    return (
      String(o.id).includes(term) ||
      (o.customer?.full_name || '').toLowerCase().includes(term) ||
      o.status.toLowerCase().includes(term)
    )
  })

  // Sort newest first
  const sortedOrders = [...filteredOrders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Orders</h2>
            <p>Create and manage customer orders.</p>
          </div>
          <button id="create-order-btn" className="btn btn-primary" onClick={openCreate}>
            + Create Order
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
            id="order-search"
            type="text"
            placeholder="Search by order #, customer, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={7}><div className="spinner" /></td></tr>
              ) : sortedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🛒</div>
                      <h4>{search ? 'No matching orders' : 'No orders yet'}</h4>
                      <p>{search ? 'Try a different search term.' : 'Create your first order to get started.'}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedOrders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 700 }}>#{o.id}</td>
                    <td>{o.customer?.full_name ?? '—'}</td>
                    <td className="td-secondary">{o.items?.length ?? 0} item{(o.items?.length ?? 0) !== 1 ? 's' : ''}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(o.total_amount)}</td>
                    <td><span className="badge badge-grey">{o.status}</span></td>
                    <td className="td-secondary">{formatDate(o.created_at)}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-ghost btn-sm" onClick={() => setDetailOrder(o)}>Details</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(o)}>Cancel</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal */}
      {showCreate && (
        <Modal
          title="Create Order"
          size="lg"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? 'Creating...' : 'Create Order'}
              </button>
            </>
          }
        >
          <form onSubmit={handleCreate}>
            {formErrors._server && <div className="alert alert-error">{formErrors._server}</div>}

            <div className="form-group">
              <label htmlFor="order-customer">Customer</label>
              <select
                id="order-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">Select a customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                ))}
              </select>
              {formErrors.customer && <span className="form-error">{formErrors.customer}</span>}
            </div>

            <div className="form-group">
              <label>Order Items</label>
              <div className="order-items-list">
                {orderItems.map((item, i) => {
                  const itemErr = formErrors.items?.[i] || {}
                  return (
                    <div key={i}>
                      <div className="order-item-row">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <select
                            value={item.product_id}
                            onChange={(e) => updateItem(i, 'product_id', e.target.value)}
                          >
                            <option value="">Select product...</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} (Stock: {p.quantity_in_stock})
                              </option>
                            ))}
                          </select>
                          {itemErr.product_id && <span className="form-error">{itemErr.product_id}</span>}
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => updateItem(i, 'quantity', e.target.value)}
                          />
                          {itemErr.quantity && <span className="form-error">{itemErr.quantity}</span>}
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          {item.product_id && (
                            <span className="td-secondary" style={{ fontSize: '13px', padding: '10px 0' }}>
                              @ ${parseFloat(products.find(p => p.id === parseInt(item.product_id))?.price || 0).toFixed(2)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          className="btn btn-danger btn-icon"
                          onClick={() => removeItem(i)}
                          disabled={orderItems.length <= 1}
                          style={{ alignSelf: 'center' }}
                          aria-label="Remove item"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
              <button type="button" className="add-item-btn" onClick={addItem}>
                + Add Another Item
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Order Detail Modal */}
      {detailOrder && (
        <Modal
          title={`Order #${detailOrder.id}`}
          size="lg"
          onClose={() => setDetailOrder(null)}
          footer={
            <button className="btn btn-ghost" onClick={() => setDetailOrder(null)}>Close</button>
          }
        >
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Customer</span>
              <span className="detail-value">{detailOrder.customer?.full_name ?? '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value" style={{ fontWeight: 400, fontSize: '14px' }}>{detailOrder.customer?.email ?? '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status</span>
              <span className="detail-value">
                <span className="badge badge-grey">{detailOrder.status}</span>
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Date</span>
              <span className="detail-value" style={{ fontWeight: 400, fontSize: '14px' }}>{formatDate(detailOrder.created_at)}</span>
            </div>
          </div>

          <div className="card" style={{ boxShadow: 'none' }}>
            <div className="card-header">
              <h3>Items</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Unit Price</th>
                    <th>Qty</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(detailOrder.items || []).map(item => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 500 }}>{item.product?.name ?? `Product #${item.product_id}`}</td>
                      <td><span className="td-mono">{item.product?.sku ?? '—'}</span></td>
                      <td>{formatCurrency(item.unit_price)}</td>
                      <td>{item.quantity}</td>
                      <td style={{ fontWeight: 600 }}>
                        {formatCurrency(parseFloat(item.unit_price) * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', paddingRight: '20px' }}>
            <div className="detail-item" style={{ textAlign: 'right' }}>
              <span className="detail-label">Total Amount</span>
              <span className="detail-value" style={{ fontSize: '22px' }}>{formatCurrency(detailOrder.total_amount)}</span>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <Modal
          title="Cancel Order"
          onClose={() => setDeleteTarget(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Keep Order</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Cancelling...' : 'Cancel Order'}
              </button>
            </>
          }
        >
          <p className="confirm-text">
            Are you sure you want to cancel <span className="confirm-highlight">Order #{deleteTarget.id}</span>?
            Stock will be restored for all items. This action cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  )
}
