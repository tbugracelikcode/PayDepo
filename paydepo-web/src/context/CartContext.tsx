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

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartItem extends Product {
  quantity: number;
  stock?: number;
  cartItemId?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  completePurchase: () => void;
  outOfStockItems: string[];
  showOutOfStockModal: boolean;
  handleOutOfStockClose: () => void;
  totalItems: number;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [outOfStockItems, setOutOfStockItems] = useState<string[]>([]);
  const [showOutOfStockModal, setShowOutOfStockModal] = useState(false);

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
        prev.map((p) => (p.id === productId ? { ...p, quantity: newQty } : p))
      );
      if (item.cartItemId) {
        await updateCartItemQuantity(item.cartItemId, newQty);
      }
    }
  };

  const completePurchase = async () => {
    let user = getUser();
    if (!user) return;

    const userType = localStorage.getItem('userType');

    if (userType === 'bayii') {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${user.id}`);
        if (!res.ok) {
          alert('Bayii bilgileri alınamadı.');
          return;
        }

        user = await res.json();

        if (!user.isSalesPurchasePermitted) {
          alert('Satın alma işleminiz için belgelerinizin onaylanması gerekmektedir.');
          return;
        }

        if (!user.code) {
          alert('Bayii bilgileri eksik: code alanı yok.');
          return;
        }
      } catch (err) {
        console.error('Bayii bilgileri alınırken hata:', err);
        return;
      }
    }

    const payload = {
      userId: user.id,
      localWarehouseId: user.localWarehouseId,
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems/purchase`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (res.status === 409) {
        const data = await res.json();
        setOutOfStockItems(data.outOfStockItems || []);
        setShowOutOfStockModal(true);
        return;
      }

      if (!res.ok) {
        const text = await res.text();
        console.error('Satın alma API hatası:', text);
        throw new Error('Satın alma işlemi başarısız.');
      }

      await clearCart();
      alert('Satın alma işlemi başarılı!');
    } catch (err) {
      console.error(err);
      alert('Satın alma sırasında bir hata oluştu.');
    }
  };

  const handleOutOfStockClose = async () => {
    for (const name of outOfStockItems) {
      const product = cart.find((p) => p.name === name);
      if (product) {
        await removeFromCart(product.id);
      }
    }
    setShowOutOfStockModal(false);
    setOutOfStockItems([]);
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
        completePurchase,
        outOfStockItems,
        showOutOfStockModal,
        handleOutOfStockClose,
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
