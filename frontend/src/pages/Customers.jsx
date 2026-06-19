import { useState, useEffect, useCallback } from 'react'
import Modal from '../components/Modal'
import { getCustomers, createCustomer, deleteCustomer } from '../api/customers'

const emptyForm = { full_name: '', email: '', phone: '' }

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState('')
  const [search, setSearch]       = useState('')

  // Modal state
  const [showModal, setShowModal]   = useState(false)
  const [form, setForm]             = useState(emptyForm)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving]         = useState(false)

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]         = useState(false)

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getCustomers()
      setCustomers(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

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
    if (!form.full_name.trim()) errs.full_name = 'Full name is required.'
    if (!form.email.trim()) errs.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Enter a valid email address.'
    setFormErrors(errs)
    return Object.keys(errs).length === 0
  }

  function openAdd() {
    setForm(emptyForm)
    setFormErrors({})
    setShowModal(true)
  }

  // ── Submit ──
  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
      }
      await createCustomer(payload)
      setSuccess('Customer added successfully.')
      setShowModal(false)
      fetchCustomers()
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
      await deleteCustomer(deleteTarget.id)
      setSuccess('Customer deleted successfully.')
      setDeleteTarget(null)
      fetchCustomers()
    } catch (err) {
      setError(err.message || 'Failed to delete customer.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  // ── Filtered list ──
  const filteredCustomers = customers.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Customers</h2>
            <p>Manage your customer database.</p>
          </div>
          <button id="add-customer-btn" className="btn btn-primary" onClick={openAdd}>
            + Add Customer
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
            id="customer-search"
            type="text"
            placeholder="Search customers by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Customer Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Added</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={5}><div className="spinner" /></td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-state-icon">👥</div>
                      <h4>{search ? 'No matching customers' : 'No customers yet'}</h4>
                      <p>{search ? 'Try a different search term.' : 'Add your first customer to get started.'}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.full_name}</td>
                    <td className="td-secondary">{c.email}</td>
                    <td className="td-secondary">{c.phone || '—'}</td>
                    <td className="td-secondary">{formatDate(c.created_at)}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(c)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {showModal && (
        <Modal
          title="Add Customer"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : 'Add Customer'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            {formErrors._server && <div className="alert alert-error">{formErrors._server}</div>}

            <div className="form-group">
              <label htmlFor="customer-name">Full Name</label>
              <input
                id="customer-name"
                type="text"
                placeholder="John Doe"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              {formErrors.full_name && <span className="form-error">{formErrors.full_name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="customer-email">Email</label>
              <input
                id="customer-email"
                type="email"
                placeholder="john@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {formErrors.email && <span className="form-error">{formErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="customer-phone">Phone (optional)</label>
              <input
                id="customer-phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <Modal
          title="Delete Customer"
          onClose={() => setDeleteTarget(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete Customer'}
              </button>
            </>
          }
        >
          <p className="confirm-text">
            Are you sure you want to delete <span className="confirm-highlight">{deleteTarget.full_name}</span> ({deleteTarget.email})?
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  )
}
