"use client";

import { useEffect, useState, ChangeEvent } from "react";
import type { CurrentAccountCard } from "@/types/models";

const countries = ["Türkiye", "Almanya", "Fransa", "ABD", "Kanada"];

const turkishCities = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın",
  "Balıkesir", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Canakkale", "Cankiri",
  "Corum", "Denizli", "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir",
  "Gaziantep", "Giresun", "Gümüşhane", "Hakkari", "Hatay", "Isparta", "Mersin", "Istanbul",
  "Izmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir", "Kocaeli", "Konya",
  "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir",
  "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ",
  "Tokat", "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray",
  "Bayburt", "Karaman", "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "İğdır",
  "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
];

const cityPlateMap: Record<string, string> = turkishCities.reduce((acc, city, index) => {
  const code = (index + 1).toString().padStart(2, "0");
  acc[city] = code;
  return acc;
}, {} as Record<string, string>);

type Props = {
  user: { id: string };
  onClose: () => void;
};

export default function UserInfoModal({ user, onClose }: Props) {
  const [form, setForm] = useState<CurrentAccountCard | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanged, setHasChanged] = useState(false);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${user.id}`);
        const data = await res.json();
        setForm(data);
      } catch {
        alert("Kullanıcı bilgileri alınamadı.");
        onClose();
      }
    };

    fetchUserDetails();
  }, [user.id, onClose]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => (prev ? { ...prev, [name]: value } : prev));
    setHasChanged(true);
  };

  const handleSave = async () => {
    if (!form || !hasChanged) return;

   const plateCode = form.city && cityPlateMap[form.city] ? cityPlateMap[form.city] : "00";
    const taxSuffix = form.taxNumber?.slice(-5) ?? "00000";
    const code = `${plateCode}-${taxSuffix}`;

    const updatedPayload = { ...form, code };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards/${form.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload),
      });

      if (res.ok) {
        alert('Bilgiler güncellendi. Giriş ekranına yönlendiriliyorsunuz.');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('user-login'));
        window.location.href = '/tr/login';
      } else {
        alert('Güncelleme başarısız.');
      }
    } catch {
      alert('Sunucuya ulaşılamadı.');
    }
  };

  if (!form) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded shadow-lg">
          <p className="text-center">Kullanıcı bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

 return (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded shadow-lg w-[42rem] space-y-4 relative">
      <h2 className="text-xl font-bold text-blue-700">Kullanıcı Bilgileri</h2>

      <div className="grid grid-cols-2 gap-4">
        <input disabled={!isEditing} name="name" value={form.name || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Ünvan" />
        <input disabled={!isEditing} name="shortName" value={form.shortName || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Kısa Ad" />
        <input disabled={!isEditing} name="responsible" value={form.responsible || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Yetkili" />
        <input disabled={!isEditing} name="idNumber" value={form.idNumber || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="TC Kimlik No" />

        <select disabled={!isEditing} name="country" value={form.country || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`}>
          <option value="">Ülke Seçiniz</option>
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {form.country === 'Türkiye' ? (
          <select disabled={!isEditing} name="city" value={form.city || ''} onChange={handleChange}
            className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`}>
            <option value="">Şehir Seçiniz</option>
            {turkishCities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        ) : (
          <input disabled={!isEditing} name="city" value={form.city || ''} onChange={handleChange}
            className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Şehir" />
        )}

        <input disabled={!isEditing} name="district" value={form.district || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Mahalle" />
        <input disabled={!isEditing} name="postCode" value={form.postCode || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Posta Kodu" />
        <input disabled={!isEditing} name="tel1" value={form.tel1 || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Telefon" />
        <input disabled={!isEditing} name="gsm" value={form.gsm || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="GSM" />
        <input disabled={!isEditing} name="eMail" value={form.eMail || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="E-posta" />
        <input disabled={!isEditing} name="web_" value={form.web_ || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Web" />
        <input disabled={!isEditing} name="taxAdministration" value={form.taxAdministration || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Vergi Dairesi" />
        <input disabled={!isEditing} name="taxNumber" value={form.taxNumber || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Vergi No" />
        <input disabled={!isEditing} name="userName" value={form.userName || ''} onChange={handleChange}
          className={`border p-2 rounded ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} placeholder="Kullanıcı Adı" />
        <input disabled name="code" value={form.code || ''}
          className="border p-2 rounded bg-gray-100 text-gray-500 opacity-75" placeholder="Otomatik Kod" />
        <textarea disabled={!isEditing} name="description_" value={form.description_ || ''} onChange={handleChange}
          placeholder="Açıklama" className={`border p-2 rounded col-span-2 ${!isEditing ? 'bg-gray-100 text-gray-500 opacity-75' : ''}`} />
      </div>

      <div className="flex justify-end gap-4">
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600">Değiştir</button>
        ) : (
          <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Kaydet</button>
        )}
        <button onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">Kapat</button>
      </div>
    </div>
  </div>
);

}
