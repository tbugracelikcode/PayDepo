'use client';

import { useEffect, useState } from 'react';
import { Product, OrderHistory } from '@/types/models';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function OrderHistoriesPage() {
  const [groupedOrders, setGroupedOrders] = useState<Record<string, OrderHistory[]>>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const router = useRouter();

  const baseImageHost =
    process.env.NODE_ENV === 'development'
      ? 'https://localhost:44336'
      : 'https://paydepo.com.tr';

  useEffect(() => {
    const fetchOrders = async () => {
      const userType = localStorage.getItem('userType');
      const user = localStorage.getItem('user');
      if (!userType || !user) return;

      const userId = JSON.parse(user).id;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/OrderHistories`);
      const data: OrderHistory[] = await res.json();

      const filtered = data.filter(o =>
        userType === 'bayii' ? o.currentAccountCardId === userId : o.userId === userId
      );

      const grouped = filtered.reduce((acc, order) => {
        if (!acc[order.code]) acc[order.code] = [];
        acc[order.code].push(order);
        return acc;
      }, {} as Record<string, OrderHistory[]>);

      setGroupedOrders(grouped);
    };

    const fetchProducts = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products`);
      const data: Product[] = await res.json();
      setProducts(data);
    };

    fetchOrders();
    fetchProducts();
  }, []);

  const getProduct = (productId: string) =>
    products.find((p) => p.id === productId);

  const handleImageClick = (productId: string) => {
    router.push(`/tr/products/${productId}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
        Siparişlerim
      </h1>

      {Object.entries(groupedOrders).map(([code, items]) => (
        <div key={code} className="flex justify-between items-center rounded px-6 py-4 mb-6 bg-white shadow-md">
          {/* Sol - Kod ve Tarih */}
          <div className="flex flex-col">
            <p className="text-sm text-gray-600">Sipariş Kodu:</p>
            <p className="font-bold text-lg">{code}</p>
            <p className="text-sm text-gray-500">
              {new Date(items[0].orderDate).toLocaleDateString()}
            </p>
          </div>

          {/* Orta - Ürün Görselleri */}
          <div className="flex gap-4">
            {items.map((item) => {
              const product = getProduct(item.productId);
              const imageUrl = product
                ? product.imagePath_
                  ? `${baseImageHost}${product.imagePath_.trim()}`
                  : `${baseImageHost}/global/images/no-image.png`
                : `${baseImageHost}/global/images/no-image.png`;

              return (
                <Image
                  key={item.productId}
                  src={imageUrl}
                  alt={product?.name ?? 'Ürün'}
                  width={64}
                  height={64}
                  className="rounded-md cursor-pointer shadow-md"
                  onClick={() => handleImageClick(item.productId)}
                />
              );
            })}
          </div>

          {/* Sağ - Detay Butonu */}
          <button
            onClick={() => setSelectedCode(code)}
            className="text-green-600 font-bold text-[17px] flex items-center hover:underline"
          >
            Detay <span className="ml-1">➡️</span>
          </button>
        </div>
      ))}

      {/* Modal */}
      {selectedCode && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div
            className="bg-white rounded p-6 shadow-lg relative overflow-y-auto"
            style={{ width: '900px', height: '750px' }}
          >
            <h2 className="text-xl font-bold mb-4" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
              Sipariş Detayı
            </h2>

            <div className="space-y-4 pr-2 max-h-[640px] overflow-y-auto">
              {groupedOrders[selectedCode]?.map((item) => {
                const product = getProduct(item.productId);
                const imageUrl = product
                  ? product.imagePath_
                    ? `${baseImageHost}${product.imagePath_.trim()}`
                    : `${baseImageHost}/global/images/no-image.png`
                  : `${baseImageHost}/global/images/no-image.png`;

                return (
                  <div key={item.id} className="flex items-center gap-4 border-b pb-4">
                    <Image
                      src={imageUrl}
                      alt={product?.name ?? 'Ürün'}
                      width={100}
                      height={100}
                      className="rounded cursor-pointer shadow-md"
                      onClick={() => handleImageClick(item.productId)}
                    />
                    <div className="flex flex-col flex-grow">
                      <p className="font-semibold">{product?.name}</p>
                      <p className="text-sm text-gray-600">
                        Fiyat: ₺{product?.sellerPrice?.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-600">Adet: {item.quantity}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={() => setSelectedCode(null)}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
