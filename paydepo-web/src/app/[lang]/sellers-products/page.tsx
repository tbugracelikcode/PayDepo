'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SellersProduct, Product } from '@/types/models';



const baseImageHost =
  process.env.NODE_ENV === 'development'
    ? 'https://localhost:44336'
    : 'https://paydepo.com.tr';

export default function SellersProductsPage() {
  const [products, setProducts] = useState<(Product & { sellingQuantity: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchSellersProducts = async () => {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) return;

      const user = JSON.parse(storedUser);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/SellersProducts`);
      const data: SellersProduct[] = await res.json();

      const userProducts = data.filter(item => item.currentAccountCardId === user.id);

      const detailedProducts: (Product & { sellingQuantity: number })[] = await Promise.all(
        userProducts.map(async item => {
          const productRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${item.productId}`);
          const product: Product = await productRes.json();
          return {
            ...product,
            sellingQuantity: item.sellingQuantity,
          };
        })
      );

      setProducts(detailedProducts);
      setLoading(false);
    };

    fetchSellersProducts();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-bold mb-6 text-green-800">Ürünlerim</h1>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : products.length === 0 ? (
        <p>Hiç ürününüz bulunmamaktadır.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <div
              key={product.id}
              className="bg-white shadow-md rounded-lg overflow-hidden flex flex-col"
            >
              <div
                className="w-full h-48 relative bg-gray-100 cursor-pointer"
                onClick={() => router.push(`/tr/products/${product.id}`)}
              >
                {product.imagePath_ ? (
                  <Image
                    src={`${baseImageHost}${product.imagePath_.trim()}`}
                    alt={product.name ? product.name : "Ürün"}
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
                  Stok: {product.sellingQuantity}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
