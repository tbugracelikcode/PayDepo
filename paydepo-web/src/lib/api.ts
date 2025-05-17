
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

export const fetchProductById = async (id: string) => {
  const res = await fetch(`${API_BASE}/Products/${id}/stock`);
  if (!res.ok) throw new Error('Ürün getirilemedi');
  return res.json();
};


export async function fetchAllProductHierarchy() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductHierarchy`, {
    next: { revalidate: 0 }, 
  });

  if (!res.ok) {
    throw new Error('Hiyerarşik ürün verisi alınamadı.');
  }

  return res.json();
}

export async function fetchTotalQuantityFromStock(): Promise<number> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/GrandTotalStockMovements/TotalQuantity`, {
    next: { revalidate: 60 } 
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

// === Sepet İşlemleri ===
export async function fetchCartItems(userId: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems/${userId}`);
  return await res.json();
}

export async function addToCartApi(userId: string, productId: string, quantity: number) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, productId, quantity }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Sepete ekleme başarısız: ${res.status} - ${errorText}`);
  }

  const text = await res.text();
  if (!text) return null;

  return JSON.parse(text);
}



export async function updateCartItemQuantity(id: string, quantity: number) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(quantity),
  });
  return await res.json();
}

export async function deleteCartItem(id: string) {
  await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems/${id}`, {
    method: 'DELETE',
  });
}

export async function clearUserCart(userId: string) {
  await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CartItems/clear/${userId}`, {
    method: 'DELETE',
  });
}

export async function fetchProductByIdWithStock(productId: string, regionCode: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${productId}/stock?regionCode=${regionCode}`
  );
  if (!res.ok) throw new Error('Ürün stok bilgisi alınamadı');
  return res.json();
}

export async function loginUser(username: string, password: string) {
  const loginRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!loginRes.ok) throw new Error('Giriş başarısız.');

  const loginData = await loginRes.json();

  const userDetailRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${loginData.userId}`);
  if (!userDetailRes.ok) throw new Error('Kullanıcı bilgileri alınamadı.');

  const userDetails = await userDetailRes.json();

  localStorage.setItem('user', JSON.stringify(userDetails));

  window.dispatchEvent(new Event('user-login'));
}







