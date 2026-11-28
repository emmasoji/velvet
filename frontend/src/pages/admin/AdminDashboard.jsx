import { useProducts } from '../../context/ProductsContext'
import './Admin.css'

export default function AdminDashboard() {
  const { products } = useProducts()
  const orders = JSON.parse(localStorage.getItem('velvet-orders') || '[]')
  const revenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0)

  return (
    <div>
      <h1 className="admin-title">Dashboard</h1>
      <div className="admin-stats">
        <div className="stat-card">
          <span className="stat-label">Products</span>
          <strong>{products.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Orders (local)</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Revenue (demo)</span>
          <strong>${revenue.toFixed(2)}</strong>
        </div>
      </div>
      <p className="admin-note">
        Product list is shared with the storefront. Edit products in the Products tab to update the live shop.
      </p>
    </div>
  )
}
