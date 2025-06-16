'use client';

import {  useState, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { User, CurrentAccountCard } from '@/types/models';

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

interface FormData {
  name: string;
  surName: string;
  userName: string;
  userPassword: string;
  passwordRepeat?: string;
  eMail: string;
  idNumber: string;
  tel1: string;
  gsm: string;
  country: string;
  city: string;
  district: string;
  postCode: string;
}

type Payload = Omit<FormData, 'passwordRepeat'>;

export default function RegisterUserPage() {
  const [form, setForm] = useState<FormData>({name: '',surName: '',
    userName: '', userPassword: '', passwordRepeat: '', eMail: '', idNumber: '', tel1: '',
    gsm: '', country: '', city: '', district: '', postCode: ''
  });
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const requiredFields: (keyof FormData)[] = ['name','surName','userName', 'userPassword', 'eMail', 'idNumber', 'country', 'city'];
    for (const field of requiredFields) {
      if (!form[field]) {
        setMessage('Tüm zorunlu alanlar doldurulmalıdır.');
        return false;
      }
    }
    if (form.userPassword !== form.passwordRepeat) {
      setMessage('Parolalar uyuşmuyor.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
  if (!validateForm()) return;

  const { ...rest } = form;
const payload: Payload = rest;


  try {
    const [users, accounts]: [User[], CurrentAccountCard[]] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Users`).then(res => res.json()),
      fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards`).then(res => res.json())
    ]);

    const isDuplicate = [...users, ...accounts].some(
      (x: User | CurrentAccountCard) =>
        x.userName === form.userName || x.eMail === form.eMail
    );

    if (isDuplicate) {
      setMessage('Bu kullanıcı adı veya e-posta zaten kayıtlı.');
      return;
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Users`, {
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
    <div className="bg-white p-6 sm:p-8 rounded shadow-md w-full max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-center" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
        Kullanıcı Kaydı
      </h1>
      {message && <p className="text-red-600 text-center text-sm">{message}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input name="name" placeholder="İsim giriniz." value={form.name} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="surName" placeholder="Soyisim giriniz." value={form.surName} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="userName" placeholder="Kullanıcı adı giriniz." value={form.userName} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="eMail" type="email" placeholder="E-posta adresi" value={form.eMail} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />

        <input name="userPassword" type="password" placeholder="Şifre" value={form.userPassword} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="passwordRepeat" type="password" placeholder="Şifreyi tekrar giriniz" value={form.passwordRepeat} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />

        <input name="idNumber" placeholder="Kimlik numarası" value={form.idNumber} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="tel1" placeholder="Telefon" value={form.tel1} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="gsm" placeholder="GSM" value={form.gsm} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />

        <select name="country" value={form.country} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition">
          <option value="">Ülke Seçiniz</option>
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {form.country === 'Türkiye' ? (
          <select name="city" value={form.city} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition">
            <option value="">Şehir Seçiniz</option>
            {turkishCities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        ) : (
          <input name="city" placeholder="Şehir giriniz." value={form.city} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        )}

        <input name="district" placeholder="İlçe / Mahalle" value={form.district} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
        <input name="postCode" placeholder="Posta kodu" value={form.postCode} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition" />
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
