'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { fetchCategories } from '@/lib/api';
import { Menu } from 'lucide-react';

export default function Navbar() {
  const { totalItems } = useCart();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="w-full shadow-sm z-50">
      {/* Üst Bar */}
      <div className="bg-white px-8 py-3 flex justify-start items-center">
        <Link href="/tr" className="text-3xl font-bold text-blue-700 hover:text-blue-800 transition tracking-wide">
          Paydepo
        </Link>
      </div>

      {/* Alt Bar */}
      <div className="bg-gray-50 px-6 py-2 border-t border-gray-200 flex justify-between items-center relative">
        {/* Sol: Tüm Ürünler */}
        <div className="relative flex items-center" ref={triggerRef}>
        <button
  onClick={() => setShowDropdown(!showDropdown)}
  className="px-4 py-2 text-[18px] font-semibold text-[#4c4c4c] flex items-center gap-2 transition rounded hover:bg-[#f2f2f2]"
>
  <Menu size={22} stroke="#4c4c4c" />
  <span>TÜM ÜRÜNLER</span>
</button>
        </div>

        {/* Menü: Kategoriler */}
        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute top-[100%] left-6 mt-2 w-64 bg-white border border-gray-200 shadow-lg rounded z-40"
          >
            <ul className="max-h-96 overflow-y-auto divide-y divide-gray-100">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/tr/products/${cat.id}`}
                      className="block px-4 py-3 hover:bg-gray-100 text-gray-700"
                      onClick={() => setShowDropdown(false)}
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="p-4 text-sm text-gray-500">Kategori yok</li>
              )}
            </ul>
          </div>
        )}

        {/* Orta: Arama Kutusu */}
        <div className="w-3/4 max-w-xl mx-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ürün ara..."
            className="w-full px-4 py-1.5 text-sm rounded border border-gray-300 bg-white focus:outline-none focus:border-blue-400 transition"
          />
        </div>

        {/* Sağ: Sepet */}
        <Link
          href="/tr/cart"
          className="relative text-gray-700 hover:text-blue-700 transition flex items-center px-4 py-2 bg-white border border-gray-300 rounded hover:bg-blue-50 hover:shadow-md"
        >
          <span className="text-xl font-medium">🛒</span>
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
              {totalItems}
            </span>
          )}
        </Link>
      </div>
    </div>
  );
}
