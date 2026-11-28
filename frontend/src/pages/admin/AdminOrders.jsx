import { useState } from 'react'
import './Admin.css'

export default function AdminOrders() {
  const [orders, setOrders] = useState(() =>
    JSON.parse(localStorage.getItem('velvet-orders') || '[]')
  )

  const updateStatus = (orderNumber, status) => {
    const next = orders.map((o) =>
      o.order_number === orderNumber ? { ...o, status } : o
    )
    setOrders(next)
    localStorage.setItem('velvet-orders', JSON.stringify(next))
  }

  return (
    <div>
      <h1 className="admin-title">Orders</h1>
      {orders.length === 0 ? (
        <p className="admin-note">No orders yet. Complete a checkout to see them here.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_number}>
                  <td>
                    <strong>{o.order_number}</strong>
                    {o.tracking_code && (
                      <div className="muted">{o.tracking_code}</div>
                    )}
                  </td>
                  <td>
                    {o.full_name}
                    <div className="muted">{o.email}</div>
                  </td>
                  <td>${Number(o.total).toFixed(2)}</td>
                  <td>
                    <span className={`status-pill status-${o.status}`}>{o.status}</span>
                  </td>
                  <td>{new Date(o.created_at).toLocaleString()}</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.order_number, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
