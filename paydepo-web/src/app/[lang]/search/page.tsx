'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SearchResult } from '@/types/search';
import Link from 'next/link';
import Image from 'next/image';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q')?.toLowerCase() || '';
  const [results, setResults] = useState<SearchResult[]>([]);

  const baseImageHost =
    process.env.NODE_ENV === 'development'
      ? 'https://localhost:44336'
      : 'https://paydepo.com.tr';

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
      <h1
        className="text-2xl font-bold mb-4"
        style={{ color: 'oklch(0.39 0.16 143.2)' }}
      >
        Arama Sonuçları
      </h1>

      <p className="text-sm text-gray-500 mb-4">
        “{query}” için {results.length} sonuç bulundu.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {results.map((item) =>
          item.type === 'product' ? (
            <Link key={item.id} href={`/tr/products/${item.id}`}>
              <div className="bg-white shadow-md rounded-lg p-3 transition cursor-pointer flex flex-col items-center text-center min-h-[24rem] hover:shadow-[0_6px_18px_rgba(0,0,0,0.3)]">
                <div className="relative w-52 h-52 bg-gray-50 rounded">
                  <Image
                    src={
                      item.imagePath_
                        ? `${baseImageHost}${item.imagePath_.trim()}`
                        : `${baseImageHost}/global/images/no-image.png`
                    }
                    alt={item.name}
                    fill
                    className="object-contain rounded"
                    sizes="208px"
                  />
                </div>
                <p className="mt-4 text-sm font-normal text-black min-h-12">{item.name}</p>
                {item.sellerPrice !== undefined && (
                  <p
                    className="mt-auto self-start text-[19px]"
                    style={{
                      color: 'oklch(0.39 0.16 143.2)',
                      fontWeight: 600,
                    }}
                  >
                    ₺{item.sellerPrice.toFixed(2)}
                  </p>
                )}
              </div>
            </Link>
          ) : (
            <div
              key={item.id}
              onClick={() => router.push(`/tr/search?q=${encodeURIComponent(item.name)}`)}
              className="rounded-lg p-4 transition cursor-pointer bg-gray-50 hover:shadow-[0_6px_18px_rgba(0,0,0,0.3)]"
            >
              <p className="text-xs text-gray-500">{item.breadcrumb}</p>
              <p className="text-sm font-normal mt-1 text-black">{item.name}</p>
            </div>
          )
        )}
      </div>
    </main>
  );
}
