'use client';

import { fetchProductById } from '@/lib/api';
import { Product } from '@/types/models';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import { use, useEffect, useState } from 'react';


type Props = {
  params: Promise<{ productId: string; lang: string }>; // ⚠️ paramlar artık Promise
};

export default function ProductDetailPage({ params }: Props) {
  const { productId } = use(params); // ✅ use() ile unwrap et

  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetchProductById(productId)
      .then((data) => {
        setProduct(data);
        console.log("Ürün stoku:", data.stock); // 🔍 Buraya koy!
      })
      .catch(console.error);
  }, [productId]);
  

  if (!product) return <div className="p-6">Yükleniyor...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

      {product.imagePath_ && (
        <Image
          src={product.imagePath_ || '/placeholder.png'}
          alt={product.name ?? ''}
          width={800}
          height={400}
          className="w-full h-auto max-h-[400px] object-contain mb-6 rounded shadow"
        />
      )}

      <div className="text-gray-600 mb-2">
        <span className="font-semibold">Model:</span> {product.productModel ?? '—'}
      </div>

      <div className="text-gray-600 mb-2">
        <span className="font-semibold">Fiyat:</span>{' '}
        <span className="text-blue-600 font-bold text-xl">
          {product.sellerPrice.toFixed(2)} ₺
        </span>
      </div>

      <div className="text-gray-600 mb-2">
  <span className="font-semibold">Stok Miktarı:</span> {product.stock ?? '—'}
</div>


      <button
        onClick={() => addToCart(product)}
        className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-all"
      >
        Sepete Ekle
      </button>
    </div>
  );
}
