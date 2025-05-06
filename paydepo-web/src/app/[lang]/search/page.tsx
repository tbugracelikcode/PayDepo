'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SearchResult } from '@/types/search';

export default function SearchPage() {
  const searchParams = useSearchParams();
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
        {results.map(item => (
          <div key={item.id} className="border rounded-lg p-4 hover:shadow transition">
            <p className="text-xs text-gray-400">{item.breadcrumb}</p>
            <p className="text-sm font-medium">
              {item.code ? `${item.code} / ` : ''}
              {item.name}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
