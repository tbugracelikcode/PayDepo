'use client';

import { fetchProductById } from '@/lib/api';
import { Product, ProductLine } from '@/types/models';
import { useCart } from '@/context/CartContext';
import { use, useEffect, useState } from 'react';
import Image from 'next/image';

type Props = {
  params: Promise<{ productId: string; lang: string }>;
};

export default function ProductDetailPage({ params }: Props) {
  const { productId } = use(params);
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [productLines, setProductLines] = useState<ProductLine[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [availableQuantity, setAvailableQuantity] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const baseImageHost =
    process.env.NODE_ENV === 'development'
      ? 'https://localhost:44336'
      : 'https://paydepo.com.tr';

  useEffect(() => {
    fetchProductById(productId)
      .then(setProduct)
      .catch(console.error);
  }, [productId]);

  useEffect(() => {
    const fetchLines = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${productId}/lines`);
        if (!res.ok) {
          console.error(`API Hatası: ${res.status}`);
          return;
        }

        const data: ProductLine[] = await res.json();
        const validLines = data
          .filter(pl => !pl.isDeleted && pl.quantity > 0)
          .sort((a, b) => a.sellerPrice - b.sellerPrice);

        setProductLines(validLines);
        setAvailableQuantity(validLines.length > 0 ? Math.floor(validLines[0].quantity) : 0);
      } catch (err) {
        console.error('ProductLines çekilemedi:', err);
      }
    };

    fetchLines();
  }, [productId]);

  const handleQuantityChange = (value: number) => {
    const maxQty = productLines.reduce((sum, pl) => sum + pl.quantity, 0);
    if (value > maxQty) {
      setErrorMsg('Stok miktarını aşan ürün adedi girilemez.');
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

  const imageUrl: string = product.imagePath_
    ? `${baseImageHost}${product.imagePath_.trim()}`
    : `${baseImageHost}/global/images/no-image.png`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative">
      {/* Modal (Resim Büyütme) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="relative max-w-4xl w-full h-auto p-4">
            <Image
              src={imageUrl}
              alt={product.name ?? ''}
              width={1200}
              height={800}
              className="object-contain rounded shadow-2xl mx-auto"
            />
          </div>
        </div>
      )}

      <div className="text-sm text-gray-500 mb-4">
        {product.productCategoryName} {'>'} {product.productGroupName} {'>'} {product.subProductGroupName}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_2fr_1fr] gap-6 sm:gap-8 items-start">
        {/* Sol: Görsel */}
        <div
          className="relative w-full h-96 sm:h-[33rem] bg-gray-100 rounded shadow-md hover:shadow-lg transition cursor-pointer"
          onClick={() => setIsModalOpen(true)}
        >
          <Image
            src={imageUrl}
            alt={product.name ?? ''}
            fill
            className="object-contain rounded"
            sizes="100%"
          />
        </div>

        {/* Orta: Ürün Bilgileri */}
        <div className="space-y-3 sm:pr-4">
          <div className="text-md text-gray-700 font-medium">{product.code ?? '—'}</div>
          <h1 className="text-2xl font-bold">{product.name}</h1>

          <div className="text-gray-600">
            <span className="font-semibold">Model:</span> {product.productModel ?? '—'}
          </div>

          <div className="text-gray-600">
            <span className="font-semibold">Miktar:</span>{' '}
            {availableQuantity > 0 ? `${Math.floor(availableQuantity)}+` : 'Stokta yok'}
          </div>

          <div className="mt-6 col-span-2 text-gray-700 text-base leading-relaxed">
            <h2 className="text-lg font-semibold mb-2">Özellikler:</h2>
            <p>{product.description_ ?? '—'}</p>
          </div>
        </div>

        {/* Sağ: Fiyat + Sepete Ekle */}
        <div className="flex flex-col items-start gap-4 sm:pl-4 border-t sm:border-t-0 sm:border-l pt-6 sm:pt-0">
          <div className="text-lg" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
            <span className="font-semibold">Fiyat:</span>{' '}
            {productLines.length > 0 ? `₺${productLines[0].sellingPrice.toFixed(2)}` : '—'}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input
              type="number"
              min={1}
              max={availableQuantity}
              value={quantity}
              onChange={(e) => handleQuantityChange(Number(e.target.value))}
              className="w-20 border border-gray-300 rounded px-2 py-1 text-center shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              onClick={handleAddToCart}
              className="text-white px-6 py-2 rounded-lg transition w-full sm:w-auto"
              style={{
                border: '0px solid black',
                backgroundImage: 'linear-gradient(rgb(0, 147, 28) 0%, rgb(0, 68, 24) 70%)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32, 189, 62) 0%, rgb(0, 94, 33) 70%)';
                e.currentTarget.style.boxShadow = '0 4px 10px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28) 0%, rgb(0, 68, 24) 70%)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Sepete Ekle
            </button>
          </div>

          {errorMsg && (
            <div className="bg-red-100 text-red-700 px-4 py-2 rounded shadow animate-fadeInOut">
              {errorMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
