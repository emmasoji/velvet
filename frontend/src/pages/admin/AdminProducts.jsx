import { useState } from 'react'
import { useProducts } from '../../context/ProductsContext'
import './Admin.css'

export default function AdminProducts() {
  const { products, updateProducts } = useProducts()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    badge: '',
    description: '',
    image: '',
  })

  const openNew = () => {
    setEditing('new')
    setForm({
      name: '',
      category: 'Vibrators',
      price: '',
      stock: '10',
      badge: '',
      description: '',
      image: '',
    })
  }

  const openEdit = (p) => {
    setEditing(p.id)
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock ?? 10),
      badge: p.badge || '',
      description: p.description || '',
      image: p.image || '',
    })
  }

  const save = () => {
    if (!form.name || !form.price) return
    if (editing === 'new') {
      const newProduct = {
        id: Date.now(),
        name: form.name,
        category: form.category,
        price: Number(form.price),
        originalPrice: null,
        stock: Number(form.stock) || 0,
        badge: form.badge || null,
        description: form.description,
        image: form.image || '',
        rating: 0,
        reviews: 0,
        tags: [],
      }
      updateProducts([newProduct, ...products])
    } else {
      updateProducts(
        products.map((p) =>
          p.id === editing
            ? {
                ...p,
                name: form.name,
                category: form.category,
                price: Number(form.price),
                stock: Number(form.stock) || 0,
                badge: form.badge || null,
                description: form.description,
                image: form.image || p.image || '',
              }
            : p
        )
      )
    }
    setEditing(null)
  }

  const remove = (id) => {
    if (window.confirm('Delete this product? It will disappear from the storefront too.')) {
      updateProducts(products.filter((p) => p.id !== id))
    }
  }

  return (
    <div>
      <div className="admin-header-row">
        <h1 className="admin-title">Products</h1>
        <button className="btn btn-primary" onClick={openNew}>
          + Add product
        </button>
      </div>

      <p className="admin-note" style={{ marginBottom: 16 }}>
        Changes here update the live storefront immediately (shared catalog).
      </p>

      {editing && (
        <div className="admin-form-card">
          <h3>{editing === 'new' ? 'New product' : 'Edit product'}</h3>
          <div className="admin-form-grid">
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              Category
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </label>
            <label>
              Price
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </label>
            <label>
              Stock
              <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </label>
            <label>
              Badge
              <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })}>
                <option value="">None</option>
                <option value="new">New</option>
                <option value="bestseller">Bestseller</option>
                <option value="exclusive">Exclusive</option>
              </select>
            </label>
            <label className="full">
              Image URL
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://… or Supabase Storage public URL"
              />
            </label>
            <label className="full">
              Description
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </label>
          </div>
          <div className="admin-form-actions">
            <button className="btn btn-primary" onClick={save}>Save</button>
            <button className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Badge</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.image ? (
                    <img src={p.image} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
                  ) : (
                    '—'
                  )}
                </td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>${p.price}</td>
                <td>{p.stock ?? '—'}</td>
                <td>{p.badge || '—'}</td>
                <td className="actions">
                  <button onClick={() => openEdit(p)}>Edit</button>
                  <button className="danger" onClick={() => remove(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
