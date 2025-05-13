'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { Product } from '@/types/models';
import {
  fetchCartItems,
  addToCartApi,
  updateCartItemQuantity,
  deleteCartItem,
  clearUserCart,
} from '@/lib/api';
import type { CartItemFromApi } from '@/types/cart';

type CartItem = Product & {
  quantity: number;
  stock?: number;
  cartItemId?: string;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  totalItems: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const getUser = () => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const user = getUser();
    if (user) {
      fetchCartItems(user.id).then((items: CartItemFromApi[]) => {
        setCart(
          items.map((item) => ({
            ...item.product,
            quantity: item.quantity,
            cartItemId: item.id,
          }))
        );
      });
    }
  }, []);

  useEffect(() => {
  const handleLogin = () => {
    const stored = localStorage.getItem('user');
    const user = stored ? JSON.parse(stored) : null;

    if (user?.id) {
      fetchCartItems(user.id).then((items: CartItemFromApi[]) => {
        setCart(
          items.map((item) => ({
            ...item.product,
            quantity: item.quantity,
            cartItemId: item.id,
          }))
        );
      });
    }
  };

  window.addEventListener('user-login', handleLogin);
  return () => window.removeEventListener('user-login', handleLogin);
}, []);


  const addToCart = async (product: Product, quantity: number = 1) => {
  const stored = localStorage.getItem('user');
  if (!stored) return;

  const userId = JSON.parse(stored).id;
  if (!userId) return;

  try {
    await addToCartApi(userId, product.id, quantity);

    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      const maxStock = product.stock ?? Infinity;
      const safeQuantity = Math.min(quantity, maxStock);

      if (existing) {
        return prev.map((p) =>
          p.id === product.id
            ? {
                ...p,
                quantity: Math.min(p.quantity + safeQuantity, maxStock),
              }
            : p
        );
      }

      return [...prev, { ...product, quantity: safeQuantity }];
    });
  } catch (err) {
    console.error('Ürün sepete eklenirken hata oluştu:', err);
  }
};

  const removeFromCart = async (productId: string) => {
    const item = cart.find((p) => p.id === productId);
    if (item?.cartItemId) {
      await deleteCartItem(item.cartItemId);
    }
    setCart((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCart = async () => {
    const user = getUser();
    if (user) {
      await clearUserCart(user.id);
    }
    setCart([]);
  };

  const increaseQuantity = async (productId: string) => {
    const item = cart.find((p) => p.id === productId);
    if (!item || item.quantity >= (item.stock ?? Infinity)) return;

    const newQty = item.quantity + 1;
    setCart((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, quantity: newQty } : p))
    );

    if (item.cartItemId) {
      await updateCartItemQuantity(item.cartItemId, newQty);
    }
  };

  const decreaseQuantity = async (productId: string) => {
    const item = cart.find((p) => p.id === productId);
    if (!item) return;

    const newQty = item.quantity - 1;
    if (newQty <= 0) {
      await removeFromCart(productId);
    } else {
      setCart((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, quantity: newQty } : p
        )
      );
      if (item.cartItemId) {
        await updateCartItemQuantity(item.cartItemId, newQty);
      }
    }
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        increaseQuantity,
        decreaseQuantity,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
};
