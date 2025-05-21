'use client';

import { fetchProductById } from '@/lib/api';
import { Product, CurrentAccountCard, GrandTotalStockMovement, Warehouse } from '@/types/models';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import { use, useEffect, useState } from 'react';

const warehouseCodeMap: Record<string, string> = {
  // Batı (Ege + Marmara)
  'İzmir': 'B', 'Muğla': 'B', 'Manisa': 'B', 'Aydın': 'B', 'Balıkesir': 'B', 'Çanakkale': 'B', 'Bursa': 'B',
  'Kütahya': 'B', 'Uşak': 'B', 'Afyonkarahisar': 'B', 'Tekirdağ': 'B', 'Edirne': 'B', 'Kırklareli': 'B', 'Yalova': 'B',
  'İstanbul': 'B', 'Kocaeli': 'B', 'Sakarya': 'B', 'Bilecik': 'B',

  // Doğu (Doğu Anadolu + Güneydoğu Anadolu)
  'Van': 'D', 'Ağrı': 'D', 'Iğdır': 'D', 'Bitlis': 'D', 'Hakkari': 'D', 'Erzurum': 'D', 'Erzincan': 'D',
  'Kars': 'D', 'Ardahan': 'D', 'Muş': 'D', 'Bingöl': 'D', 'Tunceli': 'D', 'Elazığ': 'D', 'Malatya': 'D',
  'Şanlıurfa': 'D', 'Diyarbakır': 'D', 'Mardin': 'D', 'Batman': 'D', 'Siirt': 'D', 'Şırnak': 'D', 'Adıyaman': 'D',

  // Kuzey (Karadeniz)
  'Trabzon': 'K', 'Rize': 'K', 'Giresun': 'K', 'Ordu': 'K', 'Samsun': 'K', 'Sinop': 'K', 'Zonguldak': 'K',
  'Bartın': 'K', 'Karabük': 'K', 'Amasya': 'K', 'Tokat': 'K', 'Bayburt': 'K', 'Gümüşhane': 'K', 'Çorum': 'K',
  'Kastamonu': 'K', 'Artvin': 'K', 'Bolu': 'K', 'Düzce': 'K',

  // Güney (Akdeniz + İç Anadolu)
  'Adana': 'G', 'Mersin': 'G', 'Hatay': 'G', 'Kahramanmaraş': 'G', 'Osmaniye': 'G', 'Gaziantep': 'G', 'Kilis': 'G',
  'Nevşehir': 'G', 'Niğde': 'G', 'Aksaray': 'G', 'Karaman': 'G', 'Konya': 'G', 'Kayseri': 'G',
  'Ankara': 'G', 'Kırıkkale': 'G', 'Yozgat': 'G', 'Kırşehir': 'G', 'Sivas': 'G', 'Eskişehir': 'G', 'Çankırı': 'G',
};


type Props = {
  params: Promise<{ productId: string; lang: string }>;
};

export default function ProductDetailPage({ params }: Props) {
  const { productId } = use(params);
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [regionalStock, setRegionalStock] = useState<number | null>(null);
  const [mainStock, setMainStock] = useState<number | null>(null);

  useEffect(() => {
    fetchProductById(productId)
      .then(setProduct)
      .catch(console.error);
  }, [productId]);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const stored = localStorage.getItem('user');
        const user: CurrentAccountCard | null = stored ? JSON.parse(stored) : null;
        const city = user?.city || '';
        const regionCode = warehouseCodeMap[city] ?? 'B';

        const [warehouses, stockMovements]: [Warehouse[], GrandTotalStockMovement[]] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Warehouses`).then(res => res.json()),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/GrandTotalStockMovements`).then(res => res.json()),
        ]);

        const localWarehouse = warehouses.find(w => w.code === regionCode && !w.isPrivate);
        const privateWarehouse = warehouses.find(w => w.isPrivate);

        const regional = stockMovements
          .filter(sm => sm.productId === productId && sm.warehouseId === localWarehouse?.id)
          .reduce((sum, sm) => sum + Number(sm.quantity), 0);

        const main = stockMovements
          .filter(sm =>
            sm.productId === productId &&
            sm.warehouseId !== localWarehouse?.id &&
            sm.warehouseId !== privateWarehouse?.id
          )
          .reduce((sum, sm) => sum + Number(sm.quantity), 0);

        setRegionalStock(regional);
        setMainStock(main);
      } catch (err) {
        console.error('Stok verisi alınamadı:', err);
      }
    };

    fetchStock();
  }, [productId]);

  const handleQuantityChange = (value: number) => {
  const totalAvailable = (regionalStock ?? 0) + (mainStock ?? 0);

  if (value > totalAvailable) {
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
        <span className="text-blue-600 font-bold text-xl">{product.sellerPrice.toFixed(2)} ₺</span>
      </div>

      <div className="text-gray-600">
        <span className="font-semibold">Bölge Depo Miktarı:</span> {regionalStock ?? '—'}
      </div>

      <div className="text-gray-600">
        <span className="font-semibold">Ana Depo Miktarı:</span> {mainStock ?? '—'}
      </div>

  

      <div className="text-gray-600">
        <span className="font-semibold">Özellikler:</span> {product.description_ ?? '—'}
      </div>

      <div className="flex items-center gap-4 mt-4">
        <input
  type="number"
  min={1}
  max={(regionalStock ?? 0) + (mainStock ?? 0)}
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
