'use client';

import { fetchProductById } from '@/lib/api';
import { Product } from '@/types/models';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import { use, useEffect, useState } from 'react';

type Props = {
  params: Promise<{ productId: string; lang: string }>;
};

export default function ProductDetailPage({ params }: Props) {
  const { productId } = use(params);
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchProductById(productId)
      .then(setProduct)
      .catch(console.error);
  }, [productId]);

  const handleQuantityChange = (value: number) => {
    if (!product?.stock) return;
    if (value > product.stock) {
      setErrorMsg('Ürünü sepete eklemek istediğiniz miktar, stok miktarını aşmıştır.');
      setTimeout(() => setErrorMsg(''), 3000);
    } else if (value < 1) {
      setErrorMsg('Sepete eklenen miktar 0 olamaz.');
      setTimeout(() => setErrorMsg(''), 3000);
    } else {
      setQuantity(value);
    }
  };

  const handleAddToCart = async () => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      setErrorMsg('Sepete ürün eklemek için giriş yapmalısınız.');
      setTimeout(() => setErrorMsg(''), 3000);
      return;
    }

    const user = JSON.parse(stored);
    if (!user?.id || !product) return;

    try {
      await addToCart(product, quantity);
    } catch (err) {
      console.error('API error:', err);
      setErrorMsg('Sepete ekleme sırasında bir hata oluştu.');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  if (!product) return <div className="p-6">Yükleniyor...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      <div className="text-[16px] text-gray-600">
        {product.productCategoryName} {'>'} {product.productGroupName} {'>'} {product.subProductGroupName}
      </div>

      <div className="text-[18px] text-gray-700 font-medium">{product.code ?? '—'}</div>

      <h1 className="text-[26px] font-bold">{product.name}</h1>

      {product.imagePath_ && (
        <Image
          src={product.imagePath_ || '/placeholder.png'}
          alt={product.name ?? ''}
          width={800}
          height={400}
          className="w-full h-auto max-h-[400px] object-contain rounded shadow"
        />
      )}

      <div className="text-gray-600">
        <span className="font-semibold">Model:</span> {product.productModel ?? '—'}
      </div>

      <div className="text-gray-600">
        <span className="font-semibold">Fiyat:</span>{' '}
        <span className="text-blue-600 font-bold text-xl">
          {product.sellerPrice.toFixed(2)} ₺
        </span>
      </div>

      <div className="text-gray-600">
        <span className="font-semibold">Stok Miktarı:</span> {product.stock ?? '—'}
      </div>

      <div className="text-gray-600">
        <span className="font-semibold">Özellikler:</span> {product.description_ ?? '—'}
      </div>

      <div className="flex items-center gap-4 mt-4">
        <input
          type="number"
          min={1}
          max={product.stock}
          value={quantity}
          onChange={(e) => handleQuantityChange(Number(e.target.value))}
          className="w-20 border rounded px-2 py-1 text-center"
        />
        <button
          onClick={handleAddToCart}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
        >
          Sepete Ekle
        </button>
      </div>

      {errorMsg && (
        <div className="mt-2 bg-red-100 text-red-700 px-4 py-2 rounded shadow animate-fadeInOut">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
