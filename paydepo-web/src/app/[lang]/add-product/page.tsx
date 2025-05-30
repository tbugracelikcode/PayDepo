'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface ProductOption {
  id: string;
  name: string;
  brandId: string;
  productModel: string;
  productCategoryId: string;
  productGroupId: string;
  subProductGroupId: string;
  bottomLimitPrice: number;
  topLimitPrice: number;
  description_: string;
  imagePath_: string;
}

interface Category { id: string; name: string; }
interface Group { id: string; name: string; }
interface SubGroup { id: string; name: string; }
interface Brand { id: string; name: string; }
interface NameMap { [id: string]: string; }

const baseImageHost =
  process.env.NODE_ENV === 'development'
    ? 'https://localhost:44336'
    : 'https://paydepo.com.tr';

export default function AddProductPage() {
  const [allProducts, setAllProducts] = useState<ProductOption[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);

  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sellerPrice, setSellerPrice] = useState<number | ''>('');
  const [brandId, setBrandId] = useState('');
  const [productModel, setProductModel] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);

  const [category, setCategory] = useState('');
  const [group, setGroup] = useState('');
  const [subGroup, setSubGroup] = useState('');
  const [priceError, setPriceError] = useState('');

  const [categoryNames, setCategoryNames] = useState<NameMap>({});
  const [groupNames, setGroupNames] = useState<NameMap>({});
  const [subGroupNames, setSubGroupNames] = useState<NameMap>({});
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products`).then(res => res.json()).then(setAllProducts);
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Brands`).then(res => res.json()).then(setBrands);
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductCategories`)
      .then(res => res.json())
      .then((data: Category[]) => setCategoryNames(Object.fromEntries(data.map(c => [c.id, c.name]))));
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductGroups`)
      .then(res => res.json())
      .then((data: Group[]) => setGroupNames(Object.fromEntries(data.map(g => [g.id, g.name]))));
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/SubProductGroups`)
      .then(res => res.json())
      .then((data: SubGroup[]) => setSubGroupNames(Object.fromEntries(data.map(s => [s.id, s.name]))));
  }, []);

  useEffect(() => {
    const match = allProducts.find(p => p.name.toLowerCase() === productName.toLowerCase());

    if (match) {
      setSelectedProduct(match);
      setBrandId(match.brandId);
      setProductModel(match.productModel);
      setDescription(match.description_);
      setCategory(match.productCategoryId);
      setGroup(match.productGroupId);
      setSubGroup(match.subProductGroupId);
      setImagePreview(`${baseImageHost}${match.imagePath_.trim()}`);
    } else {
      setSelectedProduct(null);
      setBrandId('');
      setProductModel('');
      setDescription('');
      setCategory('');
      setGroup('');
      setSubGroup('');
      setImagePreview('');

      if (productName.length > 2) {
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/ai-category?productName=${productName}`)
          .then(res => res.json())
          .then(data => {
            setCategory(data.categoryId);
            setGroup(data.groupId);
            setSubGroup(data.subGroupId);
          });

        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/ai-image?productName=${productName}`)
          .then(res => res.json())
          .then(data => setImagePreview(data.prompt));
      }
    }
  }, [productName, allProducts]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedImage(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    setPriceError('');
    if (
      selectedProduct &&
      typeof sellerPrice === 'number' &&
      (sellerPrice < selectedProduct.bottomLimitPrice || sellerPrice > selectedProduct.topLimitPrice)
    ) {
      setPriceError('Satıcı fiyatı, alt ve üst limitler arasında olmalıdır.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const storedUser = localStorage.getItem('user');
    if (!storedUser) return alert('Kullanıcı bilgisi alınamadı.');
    const user = JSON.parse(storedUser);
    const userType = localStorage.getItem('userType');
    if (userType !== 'bayii') return alert('Sadece bayii kullanıcıları ürün ekleyebilir.');
    if (!validateForm()) return;

    let imagePath = selectedProduct?.imagePath_ || '';

    if (uploadedImage) {
      const formData = new FormData();
      formData.append('file', uploadedImage);

      const imageUploadUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/UploadImage${selectedProduct?.id ? `?productId=${selectedProduct.id}` : ''}`;

      const res = await fetch(imageUploadUrl, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        imagePath = data.fileName;
      } else {
        return alert('Görsel yüklenemedi.');
      }
    }

    const isNew = selectedProduct === null;

    const payload = {
      productName,
      quantity,
      sellerPrice: Number(sellerPrice),
      brandId,
      productModel,
      description,
      productCategoryId: category,
      productGroupId: group,
      subProductGroupId: subGroup,
      imagePath,
      addedById: user.id,
      localWarehouseId: user.localWarehouseId,
      isNewProduct: isNew,
      existingProductId: selectedProduct?.id || null
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/add-or-update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.text();
        console.error('Ürün ekleme hatası:', err);
        return alert('Ürün kaydedilemedi.');
      }

      setShowModal(true);
      setTimeout(() => {
        setShowModal(false);
        location.reload(); // reload işlemi burada yapılıyor
      }, 2000);
    } catch (err) {
      console.error('İşlem hatası:', err);
      alert('İşlem sırasında hata oluştu.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {showModal && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-20 z-50">
          <div className="bg-green-500 text-white px-6 py-4 rounded shadow-lg">
            Ürün başarıyla kaydedildi.
          </div>
        </div>
      )}

     <h1 className="text-2xl font-bold mb-6" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
  Yeni Ürün Ekle
</h1>

      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-10">
        <div className="flex flex-col items-center md:items-start space-y-4 w-full md:w-[40%]">
         <div className="w-[24rem] h-[24rem] relative rounded bg-white shadow-md">
  {imagePreview && !imagePreview.includes('undefined') && (
    <Image
      src={imagePreview}
      alt="Preview"
      fill
      className="object-contain rounded"
      sizes="384px"
    />
  )}
</div>


         <label
  className="text-sm px-4 py-2 rounded text-white cursor-pointer transition"
  style={{
    backgroundImage: 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))',
    border: '0px solid black',
  }}
  onMouseOver={(e) => {
    e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32,189,62), rgb(0,94,33))';
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
  }}
  onMouseOut={(e) => {
    e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))';
    e.currentTarget.style.boxShadow = 'none';
  }}
>
  Görsel Seç
  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
</label>


          <div className="w-full">
            <label className="block mb-1 font-medium">Açıklama</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-3 border rounded min-h-[200px]"
              placeholder="Ürüne dair açıklama giriniz..."
            />
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div>
            <label className="block mb-1 font-medium">Ürün Adı</label>
            <input list="product-options" value={productName} onChange={e => setProductName(e.target.value)} className="w-full px-4 py-2 border rounded" />
            <datalist id="product-options">
              {allProducts.map(p => <option key={p.id} value={p.name} />)}
            </datalist>
          </div>

          {!selectedProduct && (
            <>
              <div>
                <label className="block mb-1 font-medium">Marka</label>
                <select value={brandId} onChange={e => setBrandId(e.target.value)} className="w-full px-4 py-2 border rounded" required>
                  <option value="">Marka Seçin</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block mb-1 font-medium">Model</label>
                <input type="text" value={productModel} onChange={e => setProductModel(e.target.value)} className="w-full px-4 py-2 border rounded" required />
              </div>
            </>
          )}

          <div>
            <label className="block mb-1 font-medium">Eklenecek Adet</label>
            <input type="number" min={1} value={quantity} onChange={e => setQuantity(parseInt(e.target.value))} className="w-full px-4 py-2 border rounded" required />
          </div>

          <div>
            <label className="block mb-1 font-medium">Satıcı Fiyatı (₺)</label>
            <input type="number" value={sellerPrice} onChange={e => setSellerPrice(parseFloat(e.target.value))} className="w-full px-4 py-2 border rounded" required />
            {priceError && <p className="text-sm text-red-600">{priceError}</p>}
          </div>

          {selectedProduct && (
            <p className="text-sm text-gray-500">
              Alt Limit: {selectedProduct.bottomLimitPrice} ₺ – Üst Limit: {selectedProduct.topLimitPrice} ₺
            </p>
          )}

          <div>
            <label className="block mb-1 font-medium">Kategori</label>
            <input type="text" value={categoryNames[category] || category} readOnly className="w-full px-4 py-2 border rounded bg-gray-100" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Grup</label>
            <input type="text" value={groupNames[group] || group} readOnly className="w-full px-4 py-2 border rounded bg-gray-100" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Alt Grup</label>
            <input type="text" value={subGroupNames[subGroup] || subGroup} readOnly className="w-full px-4 py-2 border rounded bg-gray-100" />
          </div>

          <button
  type="submit"
  className="text-white font-semibold px-6 py-2 rounded w-full transition"
  style={{
    backgroundImage: 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))',
    border: '0px solid black',
  }}
  onMouseOver={(e) => {
    e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(32,189,62), rgb(0,94,33))';
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
  }}
  onMouseOut={(e) => {
    e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))';
    e.currentTarget.style.boxShadow = 'none';
  }}
>
  Ürünü Kaydet
</button>

        </div>
      </form>
    </div>
  );
}
