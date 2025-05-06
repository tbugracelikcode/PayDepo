'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@/components/search/useDebouncedValue';
import SearchModal from '@/components/search/SearchModal';
import type { SearchResult } from '@/types/search';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { totalItems } = useCart();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 400);
  const [results, setResults] = useState<SearchResult[]>([]);
  const router = useRouter();

const handleSearch = () => {
  if (query.trim() !== '') {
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

  return (
    <header className="w-full bg-white border-b shadow-sm px-6 py-3 flex justify-between items-center sticky top-0 z-50">
      {/* Sol: Logo */}
      <Link href="/tr" className="text-2xl font-bold text-blue-700 hover:text-blue-800 tracking-wide">
        Paydepo
      </Link>

      {/* Orta: Arama */}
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

      {/* Sağ: Sepet + Üye Giriş */}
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

        <Link
          href="/tr/login"
          className="text-sm text-gray-700 hover:text-blue-700 transition font-medium"
        >
          Giriş Yap
        </Link>
      </div>
    </header>
  );
}
