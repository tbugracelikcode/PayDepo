// src/lib/api.ts

import { 
  ProductCategory, 
  ProductGroup, 
  SubProductGroup, 
  Product, 
  Brand, 
  Currency, 
  CurrentAccountCard, 
  Warehouse, 
  WarehouseLimit, 
  GrandTotalStockMovement, 
  ByDateStockMovement 
} from '@/types/models';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL + '/api';


// Helper
async function fetchFromApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE}/${endpoint}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`API Hatası: ${endpoint}`);
  }
  return res.json();
}

// === STOK MODÜLÜ ===
export const fetchProductCategories = () => fetchFromApi<ProductCategory[]>('ProductCategories');
export const fetchProductGroups = () => fetchFromApi<ProductGroup[]>('ProductGroups');
export const fetchSubProductGroups = () => fetchFromApi<SubProductGroup[]>('SubProductGroups');
export const fetchProducts = () => fetchFromApi<Product[]>('Products');
export const fetchBrands = () => fetchFromApi<Brand[]>('Brands');

// === FİNANS MODÜLÜ ===
export const fetchCurrencies = () => fetchFromApi<Currency[]>('Currencies');
export const fetchCurrentAccountCards = () => fetchFromApi<CurrentAccountCard[]>('CurrentAccountCards');

// === DEPO MODÜLÜ ===
export const fetchWarehouses = () => fetchFromApi<Warehouse[]>('Warehouses');
export const fetchWarehouseLimits = () => fetchFromApi<WarehouseLimit[]>('WarehouseLimits');
export const fetchGrandTotalStockMovements = () => fetchFromApi<GrandTotalStockMovement[]>('GrandTotalStockMovements');
export const fetchByDateStockMovements = () => fetchFromApi<ByDateStockMovement[]>('ByDateStockMovements');

// Tekil veri getirme örneği (id ile)
export async function fetchProductById(productId: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${productId}`, {
    next: { revalidate: 0 },
  });

  if (!res.ok) throw new Error('Ürün bulunamadı.');

  return res.json();
}


// lib/api.ts

export async function fetchAllProductHierarchy() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductHierarchy`, {
    next: { revalidate: 0 }, // caching yok, her seferinde güncel veri
  });

  if (!res.ok) {
    throw new Error('Hiyerarşik ürün verisi alınamadı.');
  }

  return res.json();
}

export async function fetchTotalQuantityFromStock(): Promise<number> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/GrandTotalStockMovements/TotalQuantity`, {
    next: { revalidate: 60 } // cache: 60 saniyelik
  });

  if (!res.ok) throw new Error('Stok adedi alınamadı');
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${API_BASE}/ProductCategories`);
  if (!res.ok) throw new Error('Kategoriler alınamadı');
  return res.json();
}


export async function fetchProductHierarchy() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductHierarchy`);
  if (!res.ok) throw new Error('Product hierarchy fetch failed');
  return res.json();
}






