'use client';

import { useEffect, useState } from 'react';
import { Product, OrderHistory, Address } from '@/types/models';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

type DateFilterOption = '1m' | '3m' | '6m' | '12m' | 'all';

export default function OrderHistoriesPage() {
  const [groupedOrders, setGroupedOrders] = useState<Record<string, OrderHistory[]>>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilterOption>('1m');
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

      const filtered = data.filter((o) =>
        userType === 'bayii' ? o.currentAccountCardId === userId : o.userId === userId
      );

      const now = new Date();
      const filterDate = (orderDateStr: string): boolean => {
        const orderDate = new Date(orderDateStr);
        switch (dateFilter) {
          case '1m':
            return orderDate >= new Date(now.setMonth(now.getMonth() - 1));
          case '3m':
            return orderDate >= new Date(now.setMonth(now.getMonth() - 3));
          case '6m':
            return orderDate >= new Date(now.setMonth(now.getMonth() - 6));
          case '12m':
            return orderDate >= new Date(now.setFullYear(now.getFullYear() - 1));
          case 'all':
          default:
            return true;
        }
      };

      const filteredByDate = filtered.filter((o) => filterDate(o.orderDate));

      const grouped = filteredByDate.reduce((acc, order) => {
        if (!acc[order.code]) acc[order.code] = [];
        acc[order.code].push(order);
        return acc;
      }, {} as Record<string, OrderHistory[]>);

      const sortedGrouped = Object.fromEntries(
        Object.entries(grouped).sort(
          ([, a], [, b]) =>
            new Date(b[0]?.orderDate ?? '').getTime() - new Date(a[0]?.orderDate ?? '').getTime()
        )
      );

      setGroupedOrders(sortedGrouped);
    };

    const fetchProducts = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products`);
      const data: Product[] = await res.json();
      setProducts(data);
    };

    fetchOrders();
    fetchProducts();
  }, [dateFilter]);

  const getProduct = (productId: string) =>
    products.find((p) => p.id === productId);

  const handleImageClick = (productId: string) => {
    router.push(`/tr/products/${productId}`);
  };

  const handleOpenModal = async (code: string) => {
    setSelectedCode(code);

    const selectedItems = groupedOrders[code];
    if (!selectedItems || selectedItems.length === 0) return;

    const addressId = selectedItems[0].addressId;
    if (!addressId) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Addresses/${addressId}`);
      if (!res.ok) throw new Error('Adres alınamadı.');
      const data: Address = await res.json();
      setSelectedAddress(data);
    } catch (err) {
      console.error('Adres çekme hatası:', err);
      setSelectedAddress(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 h-[calc(100vh-4rem)] flex flex-col">
      <h1 className="text-2xl font-bold mb-4" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
        Siparişlerim
      </h1>

      {/* 🔽 Tarih Filtresi */}
      <div className="mb-4">
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as DateFilterOption)}
          className="border border-gray-300 rounded px-3 py-2 shadow-sm"
        >
          <option value="1m">Son 1 Ay</option>
          <option value="3m">Son 3 Ay</option>
          <option value="6m">Son 6 Ay</option>
          <option value="12m">Son 1 Yıl</option>
          <option value="all">Tüm Siparişler</option>
        </select>
      </div>

      {/* 📦 Sipariş Listesi */}
      <div className="overflow-y-auto flex-grow pr-1">
        {Object.entries(groupedOrders).length === 0 && (
          <p className="text-gray-600">Seçilen tarih aralığında sipariş bulunamadı.</p>
        )}

        {Object.entries(groupedOrders).map(([code, items]) => (
          <div
            key={code}
            className="flex justify-between items-center rounded px-6 py-4 mb-6 bg-white shadow-md"
          >
            <div className="flex flex-col">
              <p className="text-sm text-gray-600">Sipariş Kodu:</p>
              <p className="font-bold text-lg">{code}</p>
              <p className="text-sm text-gray-500">
                {new Date(items[0].orderDate).toLocaleDateString()}
              </p>
            </div>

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

            <button
              onClick={() => handleOpenModal(code)}
              className="text-green-600 font-bold text-[17px] flex items-center hover:underline"
            >
              Detay <span className="ml-1">➡️</span>
            </button>
          </div>
        ))}
      </div>

      {/* 🪟 Modal */}
      {selectedCode && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div
            className="bg-white rounded shadow-lg relative flex flex-col"
            style={{ width: '900px', height: '750px' }}
          >
            <div className="p-6 overflow-y-auto flex-grow">
              <h2 className="text-xl font-bold mb-4" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
                Sipariş Detayı
              </h2>

              <div className="space-y-4 pr-2 max-h-[500px] overflow-y-auto">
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
                        <p className="text-sm text-gray-600">Adet: {item.quantity}</p>
                      </div>
                    </div>

                    
                  );
                })}
              </div>

              {selectedAddress && (
                <div className="mt-6  pt-8 text-gray-700">
                  <h3 className="font-semibold text-sm mb-2">Teslimat Adresi:</h3>
                   <p className="font-semibold text-black">{selectedAddress.name}</p>
                  <p className="text-sm">{selectedAddress.address_}</p>
                  <p className="text-sm">{`${selectedAddress.street}, No: ${selectedAddress.buildingNo}`}</p>
                  <p className="text-sm">{selectedAddress.district}</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t flex justify-end">
              <button
                onClick={() => {
                  setSelectedCode(null);
                  setSelectedAddress(null);
                }}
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
