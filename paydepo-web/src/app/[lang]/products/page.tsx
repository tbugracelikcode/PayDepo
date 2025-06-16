import { fetchProductCategories } from '@/lib/api';
import Link from 'next/link';
import { ProductCategory } from '@/types/models';

export default async function ProductsPage() {
  const categories: ProductCategory[] = await fetchProductCategories();

 return (
  <div className="px-4 sm:px-6 lg:px-8 py-6">
    <h2 className="text-2xl font-bold mb-4">Ürün Kategorileri</h2>
    <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {categories.map((cat) => (
        <li
          key={cat.id}
          className="border rounded-xl p-4 hover:shadow-lg transition-all bg-white"
        >
          <Link
            href={`/tr/products/${cat.id}`}
            className="block text-center font-medium text-gray-800 hover:underline"
          >
            {cat.name}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

}
