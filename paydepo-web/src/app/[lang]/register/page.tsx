'use client';

import { useEffect, useState, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';

interface Currency {
  id: string;
  code: string;
  name?: string;
  currencySymbol: string;
  description_?: string;
}

const countries = ['Türkiye', 'Almanya', 'Fransa', 'ABD', 'Kanada'];

const turkishCities = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın',
  'Balıkesir', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Canakkale', 'Cankiri',
  'Corum', 'Denizli', 'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Isparta', 'Mersin', 'Istanbul',
  'Izmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya',
  'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
  'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ',
  'Tokat', 'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van', 'Yozgat', 'Zonguldak', 'Aksaray',
  'Bayburt', 'Karaman', 'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan', 'İğdır',
  'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce'
];

const cityPlateMap: Record<string, string> = turkishCities.reduce((acc, city, index) => {
  const code = (index + 1).toString().padStart(2, '0');
  acc[city] = code;
  return acc;
}, {} as Record<string, string>);

interface FormData {
  name: string;
  description_: string;
  shortName: string;
  district: string;
  city: string;
  country: string;
  postCode: string;
  tel1: string;
  gsm: string;
  responsible: string;
  eMail: string;
  web_: string;
  idNumber: string;
  taxAdministration: string;
  taxNumber: string;
  userPassword: string;
  passwordRepeat?: string;
  userName: string;
  currencyId: string;
  currencySearch?: string;
  category: string;
}

type Payload = Omit<FormData, 'passwordRepeat' | 'currencySearch' | 'category'> & { code: string; category_: number };

export default function RegisterPage() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [filteredCurrencies, setFilteredCurrencies] = useState<Currency[]>([]);
  const [form, setForm] = useState<FormData>({
    name: '', description_: '', shortName: '', district: '', city: '', country: '', postCode: '',
    tel1: '', gsm: '', responsible: '', eMail: '', web_: '', idNumber: '', taxAdministration: '',
    taxNumber: '', userPassword: '', passwordRepeat: '', userName: '', currencyId: '', currencySearch: '', category: ''
  });

  const [message, setMessage] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Currencies`)
      .then(res => res.json())
      .then(setCurrencies)
      .catch(() => setCurrencies([]));
  }, []);

  useEffect(() => {
    const query = (form.currencySearch ?? '').toLowerCase();
    setFilteredCurrencies(
      currencies.filter(c => `${c.name} ${c.currencySymbol} ${c.description_}`.toLowerCase().includes(query))
    );
  }, [form.currencySearch, currencies]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const requiredFields: (keyof FormData)[] = ['idNumber', 'taxNumber', 'userName', 'userPassword', 'country', 'city', 'eMail', 'currencyId', 'category'];
    for (const field of requiredFields) {
      if (!form[field] || (field === 'taxNumber' && form.taxNumber.length !== 10)) {
        setMessage('Tüm zorunlu alanlar doldurulmalı ve vergi numarası 10 haneli olmalıdır.');
        return false;
      }
    }
    if (form.userPassword !== form.passwordRepeat) {
      setMessage('Parolalar uyuşmuyor.');
      return false;
    }
    return true;
  };

  const buildPayload = (): Payload => {
    const rest = { ...form };
    delete rest.passwordRepeat;
    delete rest.currencySearch;

    const plateCode = cityPlateMap[rest.city] ?? '00';
    const taxSuffix = rest.taxNumber.slice(-5);
    const code = `${plateCode}-${taxSuffix}`;
 const category_ = form.category === 'Teknoloji' ? 1 : 0;
    return { ...rest, code, category_ };
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    const payload = buildPayload();

    try {
      const [existingCACs, existingUsers] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards`).then(res => res.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Users`).then(res => res.json())
      ]);

      const isDuplicate = [...existingCACs, ...existingUsers].some(
        (x: { userName?: string; eMail?: string }) =>
          x.userName === form.userName || x.eMail === form.eMail
      );

      if (isDuplicate) {
        setMessage('Bu kullanıcı adı veya e-posta zaten kayıtlı.');
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) router.push('/tr/login');
      else setMessage('Kayıt başarısız: ' + (await res.text()));
    } catch {
      setMessage('Sunucuya ulaşılamadı.');
    }
  };

  return (
  <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
    <div className="bg-white p-6 sm:p-8 rounded shadow-md w-full max-w-6xl space-y-4">
      <h1 className="text-2xl font-bold mb-2 text-center" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
        Yeni Bayii Kaydı
      </h1>
      {message && <p className="text-red-600 text-center">{message}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Aşağıdaki tüm input/select/textarea elemanlarında yalnızca className güncellendi */}
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="name" placeholder="Ünvan giriniz." value={form.name} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="shortName" placeholder="Kısa ad giriniz." value={form.shortName} onChange={handleChange} />
        <select className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="category" value={form.category} onChange={handleChange}>
          <option value="">Kategori Seçiniz</option>
          <option value="Teknoloji">Teknoloji</option>
        </select>

        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="responsible" placeholder="Yetkili adı giriniz." value={form.responsible} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="idNumber" placeholder="Kimlik no giriniz." value={form.idNumber} onChange={handleChange} />
        <select className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="country" value={form.country} onChange={handleChange}>
          <option value="">Ülke Seçiniz</option>
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {form.country === 'Türkiye' ? (
          <select className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="city" value={form.city} onChange={handleChange}>
            <option value="">Şehir Seçiniz</option>
            {turkishCities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        ) : (
          <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="city" placeholder="Şehir giriniz." value={form.city} onChange={handleChange} />
        )}

        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="district" placeholder="Mahalle giriniz." value={form.district} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="postCode" placeholder="Posta kodu giriniz." value={form.postCode} onChange={handleChange} />

        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="tel1" placeholder="Telefon numarası giriniz." value={form.tel1} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="gsm" placeholder="GSM giriniz." value={form.gsm} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="eMail" placeholder="E-Posta giriniz." value={form.eMail} onChange={handleChange} />

        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="web_" placeholder="Web sitesi giriniz." value={form.web_} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="taxAdministration" placeholder="Vergi dairesi giriniz." value={form.taxAdministration} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="taxNumber" placeholder="Vergi numarası giriniz." value={form.taxNumber} onChange={handleChange} />

        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" name="userName" placeholder="Kullanıcı adı giriniz." value={form.userName} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" type="password" name="userPassword" placeholder="Kullanıcı şifresi giriniz." value={form.userPassword} onChange={handleChange} />
        <input className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" type="password" name="passwordRepeat" placeholder="Şifreyi tekrar giriniz." value={form.passwordRepeat} onChange={handleChange} disabled={!form.userPassword} />

        <div className="relative col-span-1 sm:col-span-2 lg:col-span-3">
          <input
            type="text"
            name="currencySearch"
            value={form.currencySearch}
            onChange={handleChange}
            onFocus={() => setShowDropdown(true)}
            placeholder="Para birimi seçiniz."
            className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition w-full"
          />
          {showDropdown && (
            <ul className="absolute z-10 bg-white border rounded w-full mt-1 max-h-48 overflow-y-auto shadow text-sm">
              {filteredCurrencies.map(c => (
                <li
                  key={c.id}
                  onClick={() => {
                    setForm({
                      ...form,
                      currencyId: c.id,
                      currencySearch: `${c.name} / ${c.currencySymbol} / ${c.description_}`,
                    });
                    setShowDropdown(false);
                  }}
                  className="px-3 py-2 hover:bg-blue-50 cursor-pointer"
                >
                  {c.name} / {c.currencySymbol} / {c.description_}
                </li>
              ))}
            </ul>
          )}
        </div>

        <textarea
          name="description_"
          placeholder="Açıklama yazınız."
          value={form.description_}
          onChange={handleChange}
          className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition col-span-1 sm:col-span-2 lg:col-span-3 min-h-[120px]"
        />
      </div>

      <button
        onClick={handleSubmit}
        className="w-full text-white py-2 rounded mt-4 transition"
        style={{
          border: '0px solid black',
          backgroundImage: 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
        }}
        onMouseOver={e => {
          e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(50, 200, 80), rgb(0, 100, 40))';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.3)';
        }}
        onMouseOut={e => {
          e.currentTarget.style.backgroundImage = 'linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
        }}
      >
        Kayıt Ol
      </button>
    </div>
  </div>
);

}