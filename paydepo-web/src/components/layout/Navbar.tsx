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
    <header className="w-full bg-white border-b shadow-sm px-6 py-3 flex justify-between items-center sticky top-0 z-50">
      <Link href="/tr" className="text-2xl font-bold text-blue-700 hover:text-blue-800 tracking-wide">
        Paydepo
      </Link>

      <div className="relative">
        <div className="flex items-center w-[48rem]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ürün veya kategori ara..."
            className="flex-grow px-4 py-2 border rounded text-[#111111] placeholder-[#111111]"
          />
          <button
            onClick={handleSearch}
            className="ml-[5px] w-10 h-10 flex items-center justify-center bg-gray-200 rounded-full hover:bg-gray-400 transition"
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
      className="flex items-center gap-2 text-green-700 border border-green-700 px-3 py-1 rounded hover:bg-green-100 transition"
    >
      📦 <span>Ürün Ekle</span>
    </Link>
  ) : (
    <span className="text-sm text-red-600 font-medium">
      ❌ Belge Onayınız Bulunmamaktadır
    </span>
  )
)}


      <div className="flex items-center gap-4">
        <Link
          href="/tr/cart"
          className="relative text-gray-700 hover:text-blue-700 transition px-4 py-2 border rounded hover:bg-blue-50"
        >
          🛒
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
              className="p-2 rounded-full hover:bg-gray-100 transition"
            >
              <span className="text-2xl hover:text-blue-700 transition">👤</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg z-50">
                <button
                  onClick={() => {
                    setModalOpen(true);
                    setDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 border-b"
                >
                  Kullanıcı Bilgileri
                </button>
                <div className="px-4 py-2 text-sm text-gray-700 border-b">Siparişler</div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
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
