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
    <div
      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[48rem] shadow-xl rounded z-50 p-4 max-h-[15rem] overflow-y-auto text-white"
      style={{
        backgroundImage: 'linear-gradient(357deg, rgb(225, 225, 225) 0%, rgb(250, 250, 250) 65%)',
      }}
    >
      <div className="flex justify-end mb-2">
        <button
          className="text-sm text-gray-700 hover:text-black transition"
          onClick={onClose}
        >
          Kapat ✖
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {results.map((item) => {
          const isProduct = item.type === 'product';

          const baseStyle = {
            background: 'linear-gradient(rgb(145, 239, 172), rgb(22, 179, 65))',
            color: 'white',
            transition: 'all 0.3s ease',
          };

          const hoverStyle = {
            background: 'rgb(180, 255, 190)',
            color: 'black',
            boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
          };

          if (isProduct) {
            const imageUrl = item.imagePath_
              ? `${baseImageHost}${item.imagePath_.trim()}`
              : `${baseImageHost}/global/images/no-image.png`;

            return (
              <Link
                key={item.id}
                href={`/tr/products/${item.id}`}
                onClick={onClose}
                className="rounded-[6px] p-3 text-sm flex items-center gap-4 shadow-md"
                style={baseStyle}
                onMouseEnter={(e) => {
                  Object.assign(e.currentTarget.style, hoverStyle);
                }}
                onMouseLeave={(e) => {
                  Object.assign(e.currentTarget.style, baseStyle);
                }}
              >
                <div className="relative w-20 h-20 shrink-0 bg-white rounded">
                  <Image
                    src={imageUrl}
                    alt={item.name}
                    fill
                    className="object-contain rounded"
                    sizes="80px"
                  />
                </div>
                <div className="flex flex-col">
                  <p className="text-xs">{item.breadcrumb}</p>
                  <p className="text-xs font-semibold">{item.name}</p>
                </div>
              </Link>
            );
          }

          return (
            <div
              key={item.id}
              className="rounded-[6px] p-3 text-sm shadow-md cursor-default"
              style={baseStyle}
              onMouseEnter={(e) => {
                Object.assign(e.currentTarget.style, hoverStyle);
              }}
              onMouseLeave={(e) => {
                Object.assign(e.currentTarget.style, baseStyle);
              }}
            >
              <p className="text-xs">{item.breadcrumb}</p>
              <p className="text-xs font-semibold mt-1">{item.name}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SearchModal;
