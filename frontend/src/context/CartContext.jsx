
import { createContext, useContext, useReducer, useEffect } from 'react'

const CartContext = createContext()

const getCartKey = (item) =>
  item.cartKey ||
  (item.variantId
    ? `${item.id}-${item.variantId}`
    : String(item.id))

const initialState = {
  items: JSON.parse(localStorage.getItem('velvet-cart') || '[]'),
  isOpen: false,
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const product = action.payload
      const cartKey = getCartKey(product)
      const quantity = Math.max(1, Number(product.quantity) || 1)

      const existing = state.items.find(
        (item) => getCartKey(item) === cartKey,
      )

      const items = existing
        ? state.items.map((item) =>
            getCartKey(item) === cartKey
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [
            ...state.items,
            {
              ...product,
              cartKey,
              quantity,
            },
          ]

      return { ...state, items }
    }

    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter(
          (item) => getCartKey(item) !== action.payload,
        ),
      }
    }

    case 'UPDATE_QTY': {
      const items = state.items
        .map((item) =>
          getCartKey(item) === action.payload.cartKey
            ? {
                ...item,
                quantity: Math.max(
                  0,
                  Number(action.payload.quantity) || 0,
                ),
              }
            : item,
        )
        .filter((item) => item.quantity > 0)

      return { ...state, items }
    }

    case 'CLEAR':
      return { ...state, items: [] }

    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen }

    case 'OPEN_CART':
      return { ...state, isOpen: true }

    case 'CLOSE_CART':
      return { ...state, isOpen: false }

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  useEffect(() => {
    localStorage.setItem('velvet-cart', JSON.stringify(state.items))
  }, [state.items])

  const totalItems = state.items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  )

  const totalPrice = state.items.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0,
  )

  return (
    <CartContext.Provider
      value={{
        ...state,
        dispatch,
        totalItems,
        totalPrice,

        addItem: (product) =>
          dispatch({
            type: 'ADD_ITEM',
            payload: product,
          }),

        removeItem: (cartKey) =>
          dispatch({
            type: 'REMOVE_ITEM',
            payload: cartKey,
          }),

        updateQty: (cartKey, quantity) =>
          dispatch({
            type: 'UPDATE_QTY',
            payload: { cartKey, quantity },
          }),

        clearCart: () =>
          dispatch({ type: 'CLEAR' }),

        toggleCart: () =>
          dispatch({ type: 'TOGGLE_CART' }),

        openCart: () =>
          dispatch({ type: 'OPEN_CART' }),

        closeCart: () =>
          dispatch({ type: 'CLOSE_CART' }),
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)

  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }

  return ctx
}
