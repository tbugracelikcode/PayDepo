'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SearchResult } from '@/types/search';
import Link from 'next/link';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q')?.toLowerCase() || '';
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Search`)
      .then(res => res.json())
      .then((data: SearchResult[]) => {
        const filtered = data.filter(item =>
          item.name.toLowerCase().includes(query)
        );
        setResults(filtered);
      })
      .catch(() => setResults([]));
  }, [query]);

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Arama Sonuçları</h1>
      <p className="text-sm text-gray-500 mb-4">
        “{query}” için {results.length} sonuç bulundu.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {results.map((item) =>
          item.type === 'product' ? (
            <Link key={item.id} href={`/tr/products/${item.id}`}>
              <div className="border rounded-lg p-4 hover:shadow transition cursor-pointer">
                <p className="text-[14px] text-gray-600">{item.breadcrumb}</p>
                <p className="text-[16px] font-medium mt-2 text-black">
                  {item.code ? `${item.code} / ` : ''}
                  {item.name}
                </p>
              </div>
            </Link>
          ) : (
            <div
              key={item.id}
              onClick={() => router.push(`/tr/search?q=${encodeURIComponent(item.name)}`)}
              className="border rounded-lg p-4 hover:shadow transition cursor-pointer bg-gray-50"
            >
              <p className="text-[14px] text-gray-600">{item.breadcrumb}</p>
              <p className="text-[16px] font-medium mt-2 text-gray-800">{item.name}</p>
            </div>
          )
        )}
      </div>
    </main>
  );
}
