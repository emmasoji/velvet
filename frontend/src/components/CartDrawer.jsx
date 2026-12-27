
import { Link } from 'react-router-dom'
import { X, Plus, Minus, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './CartDrawer.css'

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
    totalPrice,
    clearCart,
  } = useCart()

  return (
    <>
      <div
        className={`cart-overlay ${isOpen ? 'open' : ''}`}
        onClick={closeCart}
      />

      <aside className={`cart-drawer ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Your Cart</h2>

          <button onClick={closeCart} aria-label="Close cart">
            <X size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty</p>

            <button
              className="btn btn-primary"
              onClick={closeCart}
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => {
                const cartKey =
                  item.cartKey ||
                  (item.variantId
                    ? `${item.id}-${item.variantId}`
                    : String(item.id))

                const variantOptions =
                  item.variantOptions || {}

                return (
                  <div key={cartKey} className="cart-item">
                    <div className="cart-item-img">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                        />
                      ) : (
                        <span>◆</span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <h4>{item.name}</h4>

                      <p>
                        ${Number(item.price || 0).toFixed(2)}
                      </p>

                      {Object.entries(variantOptions).length > 0 && (
                        <div className="cart-item-variant">
                          {Object.entries(variantOptions).map(
                            ([name, value]) => (
                              <span key={name}>
                                {name}: {value}
                              </span>
                            ),
                          )}
                        </div>
                      )}

                      <div className="qty-controls">
                        <button
                          onClick={() =>
                            updateQty(
                              cartKey,
                              item.quantity - 1,
                            )
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQty(
                              cartKey,
                              item.quantity + 1,
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => removeItem(cartKey)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>

              <Link
                to="/checkout"
                className="btn btn-primary checkout-btn"
                onClick={closeCart}
              >
                Checkout · Discreet shipping
              </Link>

              <button
                className="clear-btn"
                onClick={clearCart}
              >
                Clear cart
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
