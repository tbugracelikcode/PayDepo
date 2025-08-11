'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Product, ProductLine } from '@/types/models';

const baseImageHost =
  process.env.NODE_ENV === 'development'
    ? 'https://localhost:44336'
    : 'https://paydepo.com.tr';

type DateRangeOption = '1m' | '3m' | '6m' | '1y' | 'all';

export default function SellersProductsPage() {
  const [productLines, setProductLines] = useState<(Product & ProductLine)[]>([]);
  const [loading, setLoading] = useState(true);
  const [showZeroQuantity, setShowZeroQuantity] = useState(true);
  const [dateRange, setDateRange] = useState<DateRangeOption>('1m');
  const router = useRouter();

  useEffect(() => {
    const fetchProductLines = async () => {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) return;
      const user = JSON.parse(storedUser);
      const { id } = user;

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/lines/by-user/${id}?dateRange=${dateRange}&includeZeroQuantity=${showZeroQuantity}`
        );

        if (!res.ok) throw new Error('Sunucudan veri alınamadı.');

        const productLines: ProductLine[] = await res.json();

        const detailed: (Product & ProductLine)[] = await Promise.all(
          productLines.map(async (line) => {
            const productRes = await fetch(
              `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${line.productId}`
            );
            if (!productRes.ok) throw new Error('Ürün detay alınamadı');
            const product: Product = await productRes.json();
            return { ...product, ...line };
          })
        );

        setProductLines(detailed);
      } catch (error) {
        console.error('Ürünler alınırken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductLines();
  }, [dateRange, showZeroQuantity]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-bold mb-6 text-green-800">Ürünlerim</h1>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <select
          value={dateRange}
          onChange={e => setDateRange(e.target.value as DateRangeOption)}
          className="border border-gray-300 rounded px-3 py-2"
        >
          <option value="1m">Son 1 Ay</option>
          <option value="3m">Son 3 Ay</option>
          <option value="6m">Son 6 Ay</option>
          <option value="1y">Son 1 Yıl</option>
          <option value="all">Hepsi</option>
        </select>

        <label className="inline-flex items-center text-sm gap-2">
          <input
            type="checkbox"
            checked={showZeroQuantity}
            onChange={() => setShowZeroQuantity(prev => !prev)}
            className="w-4 h-4"
          />
          Miktarı 0 olanları göster
        </label>
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : productLines.length === 0 ? (
        <p>Filtrenize uygun ürün bulunamadı.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {productLines.map(product => (
            <div
              key={product.id}
              className="bg-white shadow-md rounded-lg overflow-hidden flex flex-col"
            >
              <div
                className="w-full h-48 relative bg-gray-100 cursor-pointer"
                onClick={() => router.push(`/tr/products/${product.productId}`)}
              >
                {product.imagePath_ ? (
                  <Image
                    src={`${baseImageHost}${product.imagePath_.trim()}`}
                    alt={product.name ?? 'Ürün'}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    Görsel Yok
                  </div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <h2 className="text-[15px] font-semibold text-gray-800 mb-2">{product.name}</h2>
                <p
                  className="text-[15px] font-semibold mb-1"
                  style={{ color: 'oklch(0.39 0.16 143.2)' }}
                >
                  Fiyat: {product.sellerPrice.toFixed(2)} ₺
                </p>
                <p
                  className="text-[15px] font-semibold"
                  style={{ color: 'oklch(0.39 0.16 143.2)' }}
                >
                  Stok: {product.quantity}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
