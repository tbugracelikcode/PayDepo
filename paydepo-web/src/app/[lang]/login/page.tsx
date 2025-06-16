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
        setError('Giriş bilgileri hatalı.');
        return;
      }

      const basicUser = await res.json();

      const detailEndpoint = basicUser.type === 'bayii'
        ? `CurrentAccountCards/${basicUser.id}`
        : `Users/${basicUser.id}`;

      const detailRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/${detailEndpoint}`);
      if (!detailRes.ok) {
        setError(basicUser.type === 'bayii' ? 'Bayii bilgileri alınamadı.' : 'Kullanıcı bilgileri alınamadı.');
        return;
      }

      const fullUser = await detailRes.json();
      localStorage.setItem('user', JSON.stringify(fullUser));
      localStorage.setItem('userType', basicUser.type);
      window.dispatchEvent(new Event('user-login'));
      router.push('/tr');
    } catch {
      setError('Sunucu hatası');
    }
  };

  return (
  <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
    <div className="bg-white w-full max-w-md p-6 sm:p-8 rounded shadow-md">
      <h1
        className="text-3xl font-bold mb-6 text-center"
        style={{ color: 'oklch(0.39 0.16 143.2)' }}
      >
        Paydepo
      </h1>

      {error && <div className="text-red-600 text-sm mb-4">{error}</div>}

      <input
        type="text"
        placeholder="Kullanıcı adı veya e-posta"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        className="w-full mb-4 px-4 py-2.5 border border-gray-300 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
      />
      <input
        type="password"
        placeholder="Şifre"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full mb-6 px-4 py-2.5 border border-gray-300 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
      />

      <button
        onClick={handleLogin}
        className="w-full text-white font-semibold py-2.5 rounded transition"
        style={{
          border: '0px solid black',
          backgroundImage: 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32,189,62), rgb(0,94,33))';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        Giriş Yap
      </button>

      <p className="mt-6 text-center text-sm text-gray-500">
        Hesabınız yok mu?
      </p>
      <div className="flex justify-center gap-4 mt-2 flex-wrap">
        <Link
          href="/tr/register"
          className="text-sm hover:underline"
          style={{ color: 'oklch(0.39 0.16 143.2)' }}
        >
          Bayii Kaydı
        </Link>
        <Link
          href="/tr/registeruser"
          className="text-sm hover:underline"
          style={{ color: 'oklch(0.39 0.16 143.2)' }}
        >
          Kullanıcı Kaydı
        </Link>
      </div>
    </div>
  </div>
);

}
