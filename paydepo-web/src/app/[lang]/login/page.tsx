'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

 const handleLogin = async () => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || 'Giriş başarısız');
      return;
    }

    const basicUser = await res.json();

    // Giriş başarılı, şimdi kullanıcı detaylarını çek
    const detailRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${basicUser.id}`);
    if (!detailRes.ok) {
      setError('Kullanıcı detayları alınamadı');
      return;
    }

    const fullUser = await detailRes.json();

    localStorage.setItem('user', JSON.stringify(fullUser));
    window.dispatchEvent(new Event('user-login'));
    router.push('/tr');
  } catch {
    setError('Sunucu hatası');
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center text-blue-700">Paydepo</h1>

        {error && <div className="text-red-600 text-sm mb-4">{error}</div>}

        <input
          type="text"
          placeholder="Kullanıcı adı veya e-posta"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full mb-4 px-4 py-2 border rounded"
        />
        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-6 px-4 py-2 border rounded"
        />
        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition"
        >
          Giriş Yap
        </button>

        <p className="mt-6 text-center text-sm text-gray-500">
          Hesabın yok mu?{' '}
          <Link href="/tr/register" className="text-blue-600 hover:underline">
            Kayıt oluştur
          </Link>
        </p>
      </div>
    </div>
  );
}

 