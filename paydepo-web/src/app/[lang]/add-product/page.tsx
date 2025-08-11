"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";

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
interface Group { id: string; name: string; productCategoryId: string; }
interface SubGroup { id: string; name: string; productGroupId: string; }
interface Brand { id: string; name: string; }

interface AIResponse {
  name: string;
  productModel: string;
  description_: string;
  bottomLimitPrice: number;
  topLimitPrice: number;
  brandId?: string;
  productCategoryId?: string;
  productGroupId?: string;
  subProductGroupId?: string;
  brandToInsert?: Brand & { code: string; };
  categoryToInsert?: Category;
  groupToInsert?: Group;
  subGroupToInsert?: SubGroup & { groupAbbreviation?: string; };
}

const baseImageHost =
  process.env.NODE_ENV === "development"
    ? "https://localhost:44336"
    : "https://paydepo.com.tr";

export default function AddProductPage() {
  const [allProducts, setAllProducts] = useState<ProductOption[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [subGroups, setSubGroups] = useState<SubGroup[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sellerPrice, setSellerPrice] = useState<number | "">("");
  const [brandName, setBrandName] = useState("");
  const [brandId, setBrandId] = useState("");
  const [productModel, setProductModel] = useState("");
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);

  const [category, setCategory] = useState("");
  const [group, setGroup] = useState("");
  const [subGroup, setSubGroup] = useState("");
  const [priceError, setPriceError] = useState("");
  const [bottomLimit, setBottomLimit] = useState(0);
  const [topLimit, setTopLimit] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [aiData, setAiData] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const isAiLocked = !selectedProduct && aiData !== null;

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products`).then(res => res.json()).then(setAllProducts);
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Brands`).then(res => res.json()).then(setBrands);
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductCategories`).then(res => res.json()).then(setCategories);
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/ProductGroups`).then(res => res.json()).then(setGroups);
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/SubProductGroups`).then(res => res.json()).then(setSubGroups);
  }, []);

  useEffect(() => {
    const match = allProducts.find(p => p.name.toLowerCase() === productName.toLowerCase());
    if (match) {
      setSelectedProduct(match);
      setBrandId(match.brandId);
      setBrandName(brands.find(b => b.id === match.brandId)?.name || "");
      setProductModel(match.productModel);
      setDescription(match.description_);
      setCategory(match.productCategoryId);
      setGroup(match.productGroupId);
      setSubGroup(match.subProductGroupId);
      setImagePreview(`${baseImageHost}${match.imagePath_.trim()}`);
      setBottomLimit(match.bottomLimitPrice);
      setTopLimit(match.topLimitPrice);
    } else {
      setSelectedProduct(null);
    }
  }, [productName, allProducts, brands]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) return alert("Yalnızca JPG, PNG veya WEBP formatı desteklenir.");
    if (file.size > 2 * 1024 * 1024) return alert("Görsel boyutu 2MB'den büyük olamaz.");

    setUploadedImage(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleNameBlur = async () => {
  if (!productName.trim() || selectedProduct || aiData) return;
  setLoading(true);
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/analyze-product`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productName }),
    });

    if (res.ok) {
      const data = await res.json();
      setAiData(data);
      setShowConfirmModal(true); // ✅ önce kullanıcıya fiyat aralığı göster
    } else {
      console.error("AI ürün analizi başarısız:", await res.text());
    }
  } catch (error) {
    console.error("AI ürün analizi hatası:", error);
  } finally {
    setLoading(false);
  }
};


  const applyAiData = useCallback(() => {
    if (!aiData) return;

    if (aiData.brandToInsert && !brands.find(b => b.id === aiData.brandToInsert!.id)) {
      setBrands(prev => [...prev, aiData.brandToInsert!]);
    }
    if (aiData.categoryToInsert && !categories.find(c => c.id === aiData.categoryToInsert!.id)) {
      setCategories(prev => [...prev, aiData.categoryToInsert!]);
    }
    if (aiData.groupToInsert && !groups.find(g => g.id === aiData.groupToInsert!.id)) {
      setGroups(prev => [...prev, aiData.groupToInsert!]);
    }
    if (aiData.subGroupToInsert && !subGroups.find(s => s.id === aiData.subGroupToInsert!.id)) {
      setSubGroups(prev => [...prev, aiData.subGroupToInsert!]);
    }

    setProductName(aiData.name);
    setProductModel(aiData.productModel);
    setDescription(aiData.description_);
    setBottomLimit(aiData.bottomLimitPrice);
    setTopLimit(aiData.topLimitPrice);

    if (aiData.brandToInsert) {
      setBrandId(aiData.brandToInsert.id);
      setBrandName(aiData.brandToInsert.name);
    } else if (aiData.brandId) {
      const existingBrand = brands.find(b => b.id === aiData.brandId);
      setBrandId(existingBrand?.id || "");
      setBrandName(existingBrand?.name || "");
    }

    setCategory(aiData.categoryToInsert?.id || aiData.productCategoryId || "");
    setGroup(aiData.groupToInsert?.id || aiData.productGroupId || "");
    setSubGroup(aiData.subGroupToInsert?.id || aiData.subProductGroupId || "");

    setShowConfirmModal(false);
  }, [aiData, brands, categories, groups, subGroups]);

  



 const resetForm = () => {
  setProductName("");
  setBrandName("");
  setBrandId("");
  setProductModel("");
  setDescription("");
  setCategory("");
  setGroup("");
  setSubGroup("");
  setBottomLimit(0);
  setTopLimit(0);
  setSellerPrice("");
  setImagePreview("");
  setUploadedImage(null);
  setSelectedProduct(null);
  setAiData(null);
  setShowConfirmModal(false);
  location.reload();
};


  const validateForm = () => {
    setPriceError("");
    if (
      selectedProduct &&
      typeof sellerPrice === "number" &&
      (sellerPrice < bottomLimit || sellerPrice > topLimit)
    ) {
      setPriceError(`Satıcı fiyatı ${bottomLimit} - ${topLimit} ₺ aralığında olmalı.`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return alert("Kullanıcı bilgisi alınamadı.");

  const user = JSON.parse(storedUser);
  const userType = localStorage.getItem("userType");
  if (userType !== "bayii") return alert("Sadece bayii kullanıcıları ürün ekleyebilir.");
  if (!validateForm()) return;

  let selectedBrandId = brandId;

  // ✅ Marka insert gerekiyorsa yap
  if (!selectedProduct) {
    const brandExists = brands.find((b) => b.name.toLowerCase() === brandName.toLowerCase());
    if (!brandExists) {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Brands`);
      const currentBrands: Brand[] = await response.json();
      const newCode = (currentBrands.length + 1).toString().padStart(3, "0");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Brands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCode,
          name: brandName,
          description_: brandName,
        }),
      });
      const inserted = await res.json();
      selectedBrandId = inserted.id;
    } else {
      selectedBrandId = brandExists.id;
    }
  }

 const payload = {
  productName,
  quantity,
  sellerPrice,
  brandId: selectedBrandId || null,
  productModel,
  description,
  productCategoryId: category || null,
  productGroupId: group || null,
  subProductGroupId: subGroup || null,
  imagePath: "",
  addedById: user.id,
  localWarehouseId: user.localWarehouseId,
  isNewProduct: !selectedProduct,
  existingProductId: selectedProduct?.id || null,
  currentAccountCardId: user.id,
  bottomLimitPrice: bottomLimit,
  topLimitPrice: topLimit,
  categoryToInsert: !selectedProduct ? aiData?.categoryToInsert || null : null,
  groupToInsert: !selectedProduct ? aiData?.groupToInsert || null : null,
  subGroupToInsert: !selectedProduct ? aiData?.subGroupToInsert || null : null,
  brandToInsert: !selectedProduct ? aiData?.brandToInsert || null : null, // ✅ BURASI!
};
  // ✅ Ürün ekleme isteği
  const productRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/add-or-update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!productRes.ok) {
    const err = await productRes.text();
    console.error("Ürün ekleme hatası:", err);
    return alert("Ürün kaydedilemedi.");
  }

  const { productId } = await productRes.json();

  // ✅ Resim yüklemesi
  if (uploadedImage && productId) {
    const formData = new FormData();
    formData.append("file", uploadedImage);
    const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/UploadImage?productId=${productId}`, {
      method: "POST",
      body: formData,
    });

    if (uploadRes.ok) {
      const data = await uploadRes.json();
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Products/${productId}/update-image-path`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagePath: data.fileName }),
      });
    }
  }

  // ✅ Bildirim oluştur
  await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Notifications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentAccountCardId: user.id,
      userId: null,
      messageText: `${new Date().toLocaleDateString("tr-TR")} tarihli ${quantity} adet ${brandName} marka ve ${productModel} model ürün ekleme işleminiz başarılı!`,
      date_: new Date(),
      isViewed: false,
      isViewedDate: null,
    }),
  });

  // ✅ Başarı mesajı ve sayfa yenileme
  setShowModal(true);
  setTimeout(() => {
    setShowModal(false);
    location.reload();
  }, 2000);
};




return (
   <div className="max-w-4xl mx-auto px-4 py-6">
    {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-center items-center">
          <div className="text-white text-lg font-bold">Yapay zeka araştırması yapılıyor...</div>
        </div>
      )}
      {showModal && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-40 z-50">
          <div className="bg-green-500 text-white px-6 py-4 rounded shadow-lg">Ürün başarıyla kaydedildi.</div>
        </div>
      )}

      {showConfirmModal && aiData && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded shadow-md max-w-md">
            <p className="text-lg font-semibold mb-4">
              {aiData.name} için yapay zeka tarafından önerilen fiyat aralığı:
              <br />
              <span className="text-green-700 font-bold">{aiData.bottomLimitPrice} ₺ – {aiData.topLimitPrice} ₺</span>
            </p>
            <div className="flex justify-end gap-4 mt-4">
              <button onClick={resetForm} className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400">Vazgeç</button>
              <button onClick={applyAiData} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Onayla</button>
            </div>
          </div>
        </div>
      )}

    <h1 className="text-2xl font-bold mb-6 text-green-800">Yeni Ürün Ekle</h1>

    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-6 md:gap-10">
      {/* Sol: Görsel ve açıklama */}
      <div className="flex flex-col items-center md:items-start space-y-4 w-full md:max-w-md">
        <div className="w-full max-w-[24rem] h-[24rem] relative rounded bg-white shadow-md">
          {imagePreview && !imagePreview.includes("undefined") && (
            <Image
              src={imagePreview}
              alt="Preview"
              fill
              className="object-contain rounded"
              sizes="384px"
            />
          )}
        </div>

        <label className="text-sm px-4 py-2 rounded text-white cursor-pointer transition bg-green-700 hover:bg-green-800">
          Görsel Seç
          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </label>

        <div className="w-full">
          <label className="block mb-1 font-medium">Açıklama</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 rounded min-h-[200px]"
            placeholder="Ürüne dair açıklama giriniz..."
          />
        </div>
      </div>

      {/* Sağ: Form alanları */}
      <div className="flex-1 space-y-4">
        <div>
          <label className="block mb-1 font-medium">Ürün Adı</label>
          <input
            list="product-options"
            onBlur={handleNameBlur}
            value={productName}
            onChange={e => setProductName(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 rounded"
            required
          />
          <datalist id="product-options">
            {allProducts.map(p => <option key={p.id} value={p.name} />)}
          </datalist>
        </div>

        {!selectedProduct && (
          <>
            <div>
              <label className="block mb-1 font-medium">Marka</label>
              <input
                list="brand-options"
                value={brandName}
                disabled={isAiLocked}
                onChange={e => setBrandName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 rounded"
                required
              />
              <datalist id="brand-options">
                {brands.map(b => <option key={b.id} value={b.name} />)}
              </datalist>
            </div>
            <div>
              <label className="block mb-1 font-medium">Model</label>
              <input
                type="text"
                value={productModel}
                onChange={e => setProductModel(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 rounded"
                required
              />
            </div>
          </>
        )}

        <div>
          <label className="block mb-1 font-medium">Eklenecek Adet</label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={e => setQuantity(parseInt(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Satıcı Fiyatı (₺)</label>
          <input
            type="number"
            value={sellerPrice}
            onChange={e => setSellerPrice(parseFloat(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 rounded"
            required
          /> 
          {priceError && <p className="text-sm text-red-600">{priceError}</p>}
        </div>

        {(selectedProduct || aiData) && (
  <p className="text-sm text-gray-500">
    Alt Limit: {bottomLimit} ₺ – Üst Limit: {topLimit} ₺
  </p>
)}

        {/* Kategori */}
<div>
  <label className="block mb-1 font-medium">Kategori</label>
  {selectedProduct || isAiLocked ? (
    <input
      value={categories.find(c => c.id === category)?.name || ""}
      readOnly
      disabled
      className="w-full px-4 py-2 border border-gray-200 bg-gray-100 rounded"
    />
  ) : (
    <select
      value={category}
      onChange={e => { setCategory(e.target.value); setGroup(""); setSubGroup(""); }}
      className="w-full px-4 py-2 border border-gray-300 rounded"
      required
    >
      <option value="">Seçiniz</option>
      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  )}
</div>

{/* Grup */}
<div>
  <label className="block mb-1 font-medium">Grup</label>
  {selectedProduct || isAiLocked ? (
    <input
      value={groups.find(g => g.id === group)?.name || ""}
      readOnly
      disabled
      className="w-full px-4 py-2 border border-gray-200 bg-gray-100 rounded"
    />
  ) : (
    <select
      value={group}
      onChange={e => { setGroup(e.target.value); setSubGroup(""); }}
      className={`w-full px-4 py-2 border rounded ${
        !category
          ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
          : "bg-white border-gray-300"
      }`}
      required
      disabled={!category}
    >
      <option value="">Seçiniz</option>
      {groups
        .filter(g => g.productCategoryId === category)
        .map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
    </select>
  )}
</div>

{/* Alt Grup */}
<div>
  <label className="block mb-1 font-medium">Alt Grup</label>
  {selectedProduct || isAiLocked ? (
    <input
      value={subGroups.find(s => s.id === subGroup)?.name || ""}
      readOnly
      disabled
      className="w-full px-4 py-2 border border-gray-200 bg-gray-100 rounded"
    />
  ) : (
    <select
      value={subGroup}
      onChange={e => setSubGroup(e.target.value)}
      className={`w-full px-4 py-2 border rounded ${
        !group
          ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
          : "bg-white border-gray-300"
      }`}
      required
      disabled={!group}
    >
      <option value="">Seçiniz</option>
      {subGroups
        .filter(s => s.productGroupId === group)
        .map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  )}
</div>


        <button
          type="submit"
          className="text-white font-semibold px-6 py-2 rounded w-full transition bg-green-700 hover:bg-green-800 shadow-md"
        >
          Ürünü Kaydet
        </button>
      </div>
    </form>
  </div>
);

}
