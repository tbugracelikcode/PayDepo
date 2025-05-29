'use client';

import { useEffect, useRef, useState } from 'react';
import { fetchProductHierarchy } from '@/lib/api';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface ProductHierarchyItem {
  id: string;
  name: string;
  productGroups: {
    id: string;
    name: string;
    subProductGroups: {
      id: string;
      name: string;
      products: {
        id: string;
        name: string;
        code: string;
        imagePath_: string;
      }[];
    }[];
  }[];
}

const baseImageHost =
  process.env.NODE_ENV === 'development'
    ? 'https://localhost:44336'
    : 'https://paydepo.com.tr';

export default function Sidebar() {
  const [items, setItems] = useState<ProductHierarchyItem[]>([]);
  const [hoveredCategoryId, setHoveredCategoryId] = useState<string | null>(null);
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const [hoveredSubGroupProducts, setHoveredSubGroupProducts] = useState<
    { id: string; code: string; name: string; imagePath_: string }[] | null
  >(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProductHierarchy()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  useEffect(() => {
    function handleMouseLeave(e: MouseEvent) {
      if (
        sidebarRef.current?.contains(e.relatedTarget as Node) ||
        bridgeRef.current?.contains(e.relatedTarget as Node)
      ) {
        return;
      }
      setHoveredCategoryId(null);
      setHoveredGroupId(null);
      setHoveredSubGroupProducts(null);
    }

    const sidebarEl = sidebarRef.current;
    if (sidebarEl) sidebarEl.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      if (sidebarEl) sidebarEl.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <aside
      ref={sidebarRef}
      className="w-64 bg-white border-r p-4 h-[calc(100vh-64px)] overflow-y-auto hidden md:block relative"
    >
      <ul className="space-y-2">
        {items.map((cat) => (
          <li
            key={cat.id}
            className="group border rounded px-2 py-1"
            onMouseEnter={() => setHoveredCategoryId(cat.id)}
          >
            <div className="flex justify-between items-center cursor-pointer">
              <span className="text-[20px] font-thin text-gray-800">{cat.name}</span>
              <ChevronRight size={16} color="#000" />
            </div>

            {hoveredCategoryId === cat.id && (
              <ul className="ml-4 mt-2 space-y-1">
                {cat.productGroups.map((group) => (
                  <li
                    key={group.id}
                    onMouseEnter={() => setHoveredGroupId(group.id)}
                    className="flex flex-col gap-1"
                  >
                    <div className="flex items-center gap-1">
                      <span className="text-[18px] text-gray-700 cursor-pointer">{group.name}</span>
                      <ChevronRight size={14} color="#000" />
                    </div>

                    {hoveredGroupId === group.id && (
                      <ul className="ml-4 mt-1 space-y-1">
                        {group.subProductGroups.map((sub) => (
                          <li
                            key={sub.id}
                            onMouseEnter={() =>
                              setHoveredSubGroupProducts(
                                sub.products.map((p) => ({
                                  id: p.id,
                                  code: p.code,
                                  name: p.name,
                                  imagePath_: p.imagePath_,
                                }))
                              )
                            }
                            className="flex items-center gap-1"
                          >
                            <span className="text-[16px] text-gray-600 cursor-pointer">
                              {sub.name}
                            </span>
                            <ChevronRight size={12} color="#000" />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {hoveredSubGroupProducts && (
        <div
          ref={bridgeRef}
          className="fixed top-24 left-[256px] w-[16px] h-[36rem] z-[9998]"
        />
      )}

      {hoveredSubGroupProducts && (
        <div className="fixed top-24 left-[270px] w-[48rem] h-[36rem] bg-white shadow-xl border p-4 z-[9999] rounded overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            {hoveredSubGroupProducts.map((prod) => {
              const imageUrl =
                prod.imagePath_ && prod.imagePath_.startsWith('/')
                  ? `${baseImageHost}${prod.imagePath_.trim()}`
                  : `${baseImageHost}/global/images/no-image.png`;

              return (
                <Link
                  key={prod.id}
                  href={`/tr/products/${prod.id}`}
                  className="bg-white shadow-md hover:shadow-lg rounded-[6px] p-2 text-gray-700 text-sm transition flex items-center gap-3"
                >
                  <div className="relative w-12 h-12 shrink-0 bg-gray-50 rounded">
                    <Image
                      src={imageUrl}
                      alt={prod.name}
                      fill
                      className="object-contain rounded"
                      sizes="48px"
                    />
                  </div>
                  <span>{prod.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
