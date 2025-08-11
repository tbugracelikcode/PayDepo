'use client';

import { useCart } from '@/context/CartContext';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Address } from '@/types/models';

type UserType = {
  id: string;
};

export default function PaymentPage() {
  const { cart, clearCart } = useCart();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [user, setUser] = useState<UserType | null>(null);
  const [userType, setUserType] = useState<'user' | 'bayii' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [orderCode, setOrderCode] = useState<string>('');
  const [stockErrors, setStockErrors] = useState<string[]>([]);

  const generateOrderCode = (productCount: number): string => {
    const now = new Date();
    const day = now.getDate().toString().padStart(2, '0');
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const year = now.getFullYear();
    const hour = now.getHours().toString().padStart(2, '0');
    const letters = Array.from({ length: 3 }, () =>
      String.fromCharCode(65 + Math.floor(Math.random() * 26))
    ).join('');
    return `${productCount}${day}${month}${year}${hour}${letters}`;
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedType = localStorage.getItem('userType');
    if (storedUser && storedType && (storedType === 'user' || storedType === 'bayii')) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setUserType(storedType);
      fetchAddresses(parsed.id, storedType);
    }
  }, []);

  const fetchAddresses = async (userId: string, type: 'user' | 'bayii') => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Addresses`);
      const data: Address[] = await res.json();
      const filtered = type === 'bayii'
        ? data.filter((addr) => addr.currentAccountCardId === userId)
        : data.filter((addr) => addr.userId === userId);
      setAddresses(filtered);
    } catch {
      setErrorMessage('Adresler yüklenirken hata oluştu.');
    }
  };

  const handlePurchase = async () => {
    setErrorMessage(null);
    setStockErrors([]);

    if (!selectedAddressId || !user || !userType) return;

    try {
      const modelEndpoint =
        userType === 'bayii'
          ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${user.id}`
          : `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Users/${user.id}`;

      const userRes = await fetch(modelEndpoint);
      if (!userRes.ok) {
        setErrorMessage('Kullanıcı bilgileri alınamadı.');
        return;
      }

      const userData = await userRes.json();
      const localWarehouseId = userData.localWarehouseId;
      if (!localWarehouseId) {
        setErrorMessage('Kullanıcının bölgesel deposu tanımlı değil.');
        return;
      }

      const generatedCode = generateOrderCode(cart.length);
      setOrderCode(generatedCode);

      const purchasePayload = {
        userId: user.id,
        localWarehouseId,
        items: cart.map((item) => ({
          userId: user.id,
          productId: item.id,
          quantity: item.quantity,
        })),
      };

      const purchaseRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems/purchase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(purchasePayload),
      });

      if (purchaseRes.status === 409) {
        const data = await purchaseRes.json();
        setStockErrors(data.outOfStockItems ?? []);
        return;
      }

      if (!purchaseRes.ok) {
        setErrorMessage('Stok kontrolü başarısız.');
        return;
      }

      for (const item of cart) {
        let remainingQty = item.quantity;

        const linesRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${item.id}/lines`);
        if (!linesRes.ok) continue;

        const lines = await linesRes.json();

        for (const line of lines) {
          if (remainingQty <= 0) break;

          const usedQty = Math.min(remainingQty, line.quantity);
          const updatedQty = line.quantity - usedQty;

          const updateRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductLines/${line.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              quantity: updatedQty,
              isDeleted: updatedQty === 0 ? true : line.isDeleted,
            }),
          });

          if (updateRes.ok) {
            remainingQty -= usedQty;
          }
        }
      }

      const orderDate = new Date().toISOString();
      const orderHistories = cart.map((item) => ({
        code: generatedCode,
        productId: item.id,
        userId: userType === 'user' ? user.id : null,
        currentAccountCardId: userType === 'bayii' ? user.id : null,
        addressId: selectedAddressId,
        orderDate,
        quantity: item.quantity,
      }));

      const historyRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/OrderHistories/bulk-insert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderHistories),
      });

      if (!historyRes.ok) {
        setErrorMessage('Sipariş geçmişi kaydedilemedi.');
        return;
      }

      const today = new Date();
      const formattedDate = today.toLocaleDateString('tr-TR');
      const notification = {
        userId: userType === 'user' ? user.id : null,
        currentAccountCardId: userType === 'bayii' ? user.id : null,
        messageText: `${formattedDate} tarihli siparişiniz alınmıştır! Sipariş kodunuz ${generatedCode}`,
        date_: today.toISOString(),
        isViewed: false,
        isViewedDate: null,
      };

      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notification),
      });

      clearCart();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setErrorMessage('Sunucuya bağlanılamadı.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => router.push('/tr/cart')}
        className="mb-6 text-blue-600 hover:underline"
      >
        ← Sepete Geri Dön
      </button>

      {!success ? (
        <>
          <h1 className="text-2xl font-bold mb-4">Teslimat Adresini Seç</h1>

          {addresses.length === 0 ? (
            <p className="text-gray-600">Tanımlı adresiniz bulunmamaktadır.</p>
          ) : (
            <select
              className="border p-2 rounded w-full max-w-md mb-6"
              onChange={(e) => setSelectedAddressId(e.target.value)}
              value={selectedAddressId ?? ''}
            >
              <option value="">Adres seçin...</option>
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.name}
                </option>
              ))}
            </select>
          )}

          <button
            disabled={!selectedAddressId}
            onClick={handlePurchase}
            className={`text-white px-5 py-2 rounded transition ${
              selectedAddressId
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Satın Al
          </button>

          {errorMessage && (
            <p className="mt-4 text-red-600 font-semibold">{errorMessage}</p>
          )}

          {stockErrors.length > 0 && (
            <div className="mt-4 text-red-700">
              <p className="font-semibold mb-2">Aşağıdaki ürün(ler) stokta kalmamış:</p>
              <ul className="list-disc pl-6">
                {stockErrors.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-24">
          <h2 className="text-3xl font-bold text-green-700 mb-4">
            Satın Alma Başarılı!
          </h2>
          <p className="text-gray-700">
            Sipariş kodunuz: <strong>{orderCode}</strong>
          </p>
        </div>
      )}
    </div>
  );
}
