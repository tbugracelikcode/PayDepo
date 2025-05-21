'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import { useState } from 'react';

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
    completePurchase,
    outOfStockItems,
    showOutOfStockModal,
    handleOutOfStockClose,
  } = useCart();

  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const total = cart.reduce(
    (sum, item) => sum + item.sellerPrice * item.quantity,
    0
  );

  const handleCompletePurchase = async () => {
    const userType = localStorage.getItem('userType');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (userType === 'bayii') {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${user.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.isSalesPurchasePermitted === true) {
            completePurchase();
          } else {
            setShowPermissionModal(true);
            setTimeout(() => setShowPermissionModal(false), 4000);
          }
        } else {
          alert('Bayi bilgisi alınamadı.');
        }
      } catch {
        alert('Sunucu hatası');
      }
    } else {
      completePurchase();
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto relative">
      <h1 className="text-3xl font-bold mb-6">Sepetim</h1>

      {cart.length === 0 ? (
        <p className="text-gray-600">Sepetiniz boş.</p>
      ) : (
        <>
          <ul className="space-y-4">
            {cart.map((item) => (
              <li
                key={item.id}
                className="border rounded-lg p-4 flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-sm text-gray-600 flex items-center gap-3">
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      –
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => increaseQuantity(item.id)}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                    <span className="ml-4 text-blue-600 font-medium">
                      {item.sellerPrice.toFixed(2)} ₺
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 hover:underline text-sm"
                >
                  Kaldır
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex justify-between items-center">
            <div className="text-xl font-bold text-blue-600">
              Toplam: {total.toFixed(2)} ₺
            </div>
            <div className="flex gap-4">
              <button
                onClick={clearCart}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Sepeti Temizle
              </button>
              <button
                onClick={handleCompletePurchase}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Satın Al
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/tr"
              className="text-blue-600 hover:underline text-sm"
            >
              Alışverişe devam et
            </Link>
          </div>
        </>
      )}

      {showOutOfStockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
            <h2 className="text-xl font-bold text-red-600 mb-4">
              Ürün Stoğu Tükenmiş
            </h2>
            <p className="text-gray-700 mb-4">
              Sepetinizdeki aşağıdaki ürün(ler), başka kullanıcılar tarafından satın alındığı için stokta kalmamıştır:
            </p>
            <ul className="list-disc pl-6 text-gray-800 mb-4">
              {outOfStockItems.map((name, i) => (
                <li key={i}>{name}</li>
              ))}
            </ul>
            <button
              onClick={handleOutOfStockClose}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Tamam
            </button>
          </div>
        </div>
      )}

      {showPermissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
            <h2 className="text-xl font-bold text-yellow-600 mb-4 text-center">
              Satın Alma İşlemi Bekletiliyor
            </h2>
            <p className="text-center text-gray-700">
              Satın alma işleminizin tamamlanabilmesi için belgelerinizin onaylanması gerekmektedir.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
