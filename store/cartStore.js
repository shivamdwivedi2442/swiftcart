import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      cartItems: [],

      addToCart: (product) => {
        const { cartItems } = get();
        const existingItem = cartItems.find((item) => item._id === product._id);

        if (existingItem) {
          set({
            cartItems: cartItems.map((item) =>
              item._id === product._id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          });
        } else {
          set({ cartItems: [...cartItems, { ...product, quantity: 1 }] });
        }
      },

      // Product remove
      removeFromCart: (productId) => {
        set({
          cartItems: get().cartItems.filter((item) => item._id !== productId),
        });
      },

      // Quantity update (+ or -)
      updateQuantity: (productId, quantity) => {
        if (quantity < 1) return;
        set({
          cartItems: get().cartItems.map((item) =>
            item._id === productId ? { ...item, quantity } : item
          ),
        });
      },

      // Cart clear (After Payment success)
      clearCart: () => set({ cartItems: [] }),

      // Total Price calculate karna
      getCartTotal: () => {
        return get().cartItems.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: 'swiftcart-storage',
    }
  )
);