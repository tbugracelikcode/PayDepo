'use client';

import { FC } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface SearchItem {
  id: string;
  type: 'category' | 'group' | 'subgroup' | 'product';
  name: string;
  breadcrumb: string;
  code?: string;
  imagePath_?: string; 
}

interface Props {
  results: SearchItem[];
  onClose: () => void;
}

const baseImageHost =
  process.env.NODE_ENV === 'development'
    ? 'https://localhost:44336'
    : 'https://paydepo.com.tr';

const SearchModal: FC<Props> = ({ results, onClose }) => {
  if (!results.length) return null;

  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[48rem] bg-white shadow-xl rounded z-50 border p-4 max-h-[15rem] overflow-y-auto">
      <div className="flex justify-end mb-2">
        <button className="text-sm text-gray-500" onClick={onClose}>Kapat ✖</button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {results.map((item) => {
          const isProduct = item.type === 'product';

          if (isProduct) {
            const imageUrl = item.imagePath_
              ? `${baseImageHost}${item.imagePath_.trim()}`
              : `${baseImageHost}/global/images/no-image.png`;

            return (
              <Link
                key={item.id}
                href={`/tr/products/${item.id}`}
                onClick={onClose}
                className="border rounded p-3 hover:bg-gray-50 transition flex items-center gap-4"
              >
                <div className="relative w-26 h-26 shrink-0 border rounded bg-gray-50">
                  <Image
                    src={imageUrl}
                    alt={item.name}
                    fill
                    className="object-contain rounded"
                    sizes="100px"
                  />
                </div>
                <div className="flex flex-col">
                  <p className="text-xs text-gray-400">{item.breadcrumb}</p>
                  <p className="text-xs font-semibold text-gray-800">
                    {item.name}
                  </p>
                </div>
              </Link>
            );
          }

          return (
            <div
              key={item.id}
              className="border rounded p-3 hover:bg-gray-50"
            >
              <p className="text-xs text-gray-400">{item.breadcrumb}</p>
              <br></br>
             <p className="text-xs font-semibold text-gray-800">{item.name}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SearchModal;
