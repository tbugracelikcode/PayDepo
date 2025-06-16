'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@/components/search/useDebouncedValue';
import SearchModal from '@/components/search/SearchModal';
import type { SearchResult } from '@/types/search';
import { useRouter } from 'next/navigation';
import type { CurrentAccountCard } from '@/types/models';
import UserInfoModal from '@/components/layout/UserInfoModal';

export default function Navbar() {
  const { totalItems } = useCart();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 400);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [user, setUser] = useState<CurrentAccountCard | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const updateUser = () => {
      const storedUser = localStorage.getItem('user');
      setUser(storedUser ? JSON.parse(storedUser) : null);
    };

    updateUser();
    window.addEventListener('user-login', updateUser);
    return () => window.removeEventListener('user-login', updateUser);
  }, []);

  const handleSearch = () => {
    if (query.trim()) {
      router.push(`/tr/search?q=${encodeURIComponent(query.trim())}`);
      setResults([]);
    }
  };

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Search`)
      .then(res => res.json())
      .then((data: SearchResult[]) => {
        const filtered = data.filter(item =>
          item.name.toLowerCase().includes(debouncedQuery.toLowerCase())
        );
        setResults(filtered);
      })
      .catch(() => setResults([]));
  }, [debouncedQuery]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setDropdownOpen(false);
    window.dispatchEvent(new Event('user-login'));
    router.push('/tr/login');
  };

  return (
    <header
      className="w-full shadow-sm px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap gap-4 justify-between items-center sticky top-0 z-50"
      style={{
        backgroundImage: 'linear-gradient(357deg, rgb(108 108 108) 0%, #e9e4e4 65%)',
      }}
    >
      <Link
        href="/tr"
        className="text-2xl font-bold tracking-wide hover:opacity-90"
        style={{
          color: 'oklch(0.39 0.16 143.2)',
        }}
      >
        Paydepo
      </Link>

      <div className="relative flex-1 max-w-2xl">
        <div className="flex items-center w-full">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ürün veya kategori ara..."
            className="flex-grow px-4 py-2 rounded text-[#111111] placeholder-[#111111] bg-white outline-none border border-gray-300 shadow-sm focus:ring-2 focus:ring-green-500 transition"
          />
          <button
            onClick={handleSearch}
            className="ml-2 w-10 h-10 flex items-center justify-center bg-gray-200 rounded-full hover:bg-gray-400 transition"
          >
            🔍
          </button>
        </div>
        <SearchModal results={results} onClose={() => setQuery('')} />
      </div>

      {user && localStorage.getItem('userType') === 'bayii' && (
        user.isSalesPurchasePermitted ? (
          <Link
            href="/tr/add-product"
            className="flex items-center gap-2 px-3 py-1 rounded transition hover:shadow-lg text-white"
            style={{
              backgroundImage: 'linear-gradient(rgb(0, 147, 28) 0%, rgb(0, 68, 24) 70%)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32, 189, 62) 0%, rgb(0, 94, 33) 70%)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28) 0%, rgb(0, 68, 24) 70%)';
            }}
          >
            📦 <span className="text-[18px] text-white">Ürün Ekle</span>
          </Link>
        ) : (
          <span className="text-red-600 text-[20px] font-medium">
            ❌ Belge Onayınız Bulunmamaktadır
          </span>
        )
      )}

      <div className="flex items-center gap-4">
        <Link
          href="/tr/cart"
          className="relative text-white transition px-4 py-2 rounded hover:shadow-lg"
          style={{
            backgroundImage: 'linear-gradient(rgb(0, 147, 28) 0%, rgb(0, 68, 24) 70%)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32, 189, 62) 0%, rgb(0, 94, 33) 70%)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28) 0%, rgb(0, 68, 24) 70%)';
          }}
        >
          <span className="text-xl">🛒</span>
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
              {totalItems}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="p-2 rounded-full hover:bg-white/30 transition"
            >
              <span className="text-3xl text-white">👤</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-xl z-50 text-[16px]">
                <button
                  onClick={() => {
                    setModalOpen(true);
                    setDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-200 transition"
                >
                  Kullanıcı Bilgileri
                </button>
                <Link
                  href="/tr/order-histories"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-200 transition"
                  onClick={() => setDropdownOpen(false)}
                >
                  Sipariş Geçmişi
                </Link>
                <Link
                  href="/tr/accountaddresses"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-200 transition"
                  onClick={() => setDropdownOpen(false)}
                >
                  Adreslerim
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-100 transition"
                >
                  Çıkış
                </button>
              </div>
            )}

            {modalOpen && user && (
              <UserInfoModal user={user} onClose={() => setModalOpen(false)} />
            )}
          </div>
        ) : (
          <Link
            href="/tr/login"
            className="text-sm text-gray-700 hover:text-blue-700 transition font-medium"
          >
            Giriş Yap
          </Link>
        )}
      </div>
    </header>
  );
}
