import { FC } from 'react';
import Link from 'next/link';

interface SearchItem {
  id: string;
  type: 'category' | 'group' | 'subgroup' | 'product';
  name: string;
  breadcrumb: string;
  code?: string;
}

interface Props {
  results: SearchItem[];
  onClose: () => void;
}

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
          return isProduct ? (
            <Link
              key={item.id}
              href={`/tr/products/${item.id}`}
              onClick={onClose}
              className="border rounded p-3 hover:bg-gray-50 transition block"
            >
              <p className="text-xs text-gray-400 mb-1">{item.breadcrumb}</p>
              <p className="text-sm font-medium text-gray-800">
                {item.code ? `${item.code} / ` : ''}
                {item.name}
              </p>
            </Link>
          ) : (
            <div
              key={item.id}
              className="border rounded p-3 hover:bg-gray-50"
            >
              <p className="text-xs mb-1">{item.breadcrumb}</p>
              <p className="text-sm font-medium">{item.name}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SearchModal;
