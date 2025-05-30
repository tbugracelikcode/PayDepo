'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import Image from 'next/image';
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

  const baseImageHost =
    process.env.NODE_ENV === 'development'
      ? 'https://localhost:44336'
      : 'https://paydepo.com.tr';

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
    <div className="p-6 max-w-6xl mx-auto relative">
      <h1
        className="text-3xl font-bold mb-6"
        style={{ color: 'oklch(0.39 0.16 143.2)' }}
      >
        Sepetim
      </h1>

      {cart.length === 0 ? (
        <p className="text-gray-600">Sepetiniz boş.</p>
      ) : (
        <>
          <ul className="space-y-6">
            {cart.map((item) => {
              const imageUrl = item.imagePath_
                ? `${baseImageHost}${item.imagePath_.trim()}`
                : `${baseImageHost}/global/images/no-image.png`;

              return (
                <li
                  key={item.id}
                  className="rounded-xl p-6 flex gap-8 items-center min-h-[10rem] w-full shadow-md"
                >
                  <div className="relative w-32 h-32 bg-gray-100 shrink-0 rounded shadow-md">
                    <Image
                      src={imageUrl}
                      alt={item.name ?? ''}
                      fill
                      className="object-contain rounded"
                      sizes="128px"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-lg text-gray-800 mb-2 break-words">{item.name}</div>
                    <div className="text-sm text-gray-600 flex items-center gap-3 flex-wrap">
                      <button
                        onClick={() => decreaseQuantity(item.id)}
                        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                      >
                        –
                      </button>
                      <span className="text-base">{item.quantity}</span>
                      <button
                        onClick={() => increaseQuantity(item.id)}
                        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                      >
                        +
                      </button>
                      <span
                        className="ml-4 text-base font-semibold"
                        style={{ color: 'oklch(0.39 0.16 143.2)' }}
                      >
                        {item.sellerPrice.toFixed(2)} ₺
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:underline text-[15px]"
                  >
                    Kaldır
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex justify-between items-center flex-wrap gap-4">
            <div
              className="text-2xl font-bold"
              style={{ color: 'oklch(0.39 0.16 143.2)' }}
            >
              Toplam: {total.toFixed(2)} ₺
            </div>
            <div className="flex gap-4">
              <button
                onClick={clearCart}
                className="text-white px-5 py-2 rounded transition"
                style={{
                  border: '0px solid black',
                  backgroundImage: 'linear-gradient(rgb(255 60 60), rgb(173 0 0))',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(255, 100, 100), rgb(200, 40, 40))';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(255 60 60), rgb(173 0 0))';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                Sepeti Temizle
              </button>
              <button
                onClick={handleCompletePurchase}
                className="text-white px-5 py-2 rounded transition"
                style={{
                  border: '0px solid black',
                  backgroundImage: 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32, 189, 62), rgb(0, 94, 33))';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                Satın Al
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/tr"
              className="hover:underline text-sm"
              style={{
                fontSize: '16px',
                color: 'oklch(0.39 0.16 143.2)',
              }}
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
