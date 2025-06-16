'use client';

import { useEffect, useState } from 'react';
import { addAddress, deleteAddress, fetchAddresses, updateAddress } from '@/lib/api';
import type { Address, CurrentAccountCard, User } from '@/types/models';

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [form, setForm] = useState<Address | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [user, setUser] = useState<CurrentAccountCard | User | null>(null);
  const [userType, setUserType] = useState<'bayii' | 'user' | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const type = localStorage.getItem('userType');
    if (storedUser && type) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setUserType(type as 'bayii' | 'user');
    }
  }, []);

  useEffect(() => {
    if (user && userType) {
      fetchAddresses(user.id, userType)
        .then(setAddresses)
        .catch(console.error);
    }
  }, [user, userType]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!form) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const openModal = (address: Address | null = null) => {
    setForm(
      address ?? {
        id: '',
        name: '',
        street: '',
        district: '',
        buildingNo: '',
        address_: '',
        userId: null,
        currentAccountCardId: null,
      }
    );
    setSelectedAddress(address);
    setShowModal(true);
  };

  const validateForm = () => {
    if (!form) return false;
    const newErrors: { [key: string]: string } = {};
    if (!form.name) newErrors.name = 'Adres başlığı zorunludur';
    if (!form.district) newErrors.district = 'Mahalle zorunludur';
    if (!form.street) newErrors.street = 'Cadde zorunludur';
    if (!form.buildingNo) newErrors.buildingNo = 'Bina No zorunludur';
    if (!form.address_) newErrors.address_ = 'Adres detayı zorunludur';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || !form || !userType || !user) return;

    const dto = {
      ...form,
      id: selectedAddress ? form.id : undefined,
      userId: userType === 'user' ? user.id : null,
      currentAccountCardId: userType === 'bayii' ? user.id : null,
    };

    try {
      if (selectedAddress) {
        await updateAddress(form.id, dto as Address);
      } else {
        await addAddress(dto as Address);
      }
      const refreshed = await fetchAddresses(user.id, userType);
      setAddresses(refreshed);
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!selectedAddress) return;
    try {
      await deleteAddress(selectedAddress.id);
      const refreshed = await fetchAddresses(user!.id, userType!);
      setAddresses(refreshed);
      setShowDeleteModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'oklch(0.39 0.16 143.2)' }}>
          Adreslerim
        </h1>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
        >
          ➕ Adres Ekle
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {addresses.map((address) => (
          <div
            key={address.id}
            className="shadow-xl rounded-xl p-4 bg-white relative transition hover:shadow-2xl"
          >
            <h2 className="font-bold text-lg text-gray-800">{address.name}</h2>
            <p className="text-gray-700 mt-1">{address.district}, {address.street}, No: {address.buildingNo}</p>
            <p className="text-gray-600 mt-1 whitespace-pre-wrap">{address.address_}</p>
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                onClick={() => openModal(address)}
                className="text-blue-600 hover:text-blue-800 transition"
                title="Düzenle"
              >
                ✏️
              </button>
              <button
                onClick={() => {
                  setSelectedAddress(address);
                  setShowDeleteModal(true);
                }}
                className="text-red-600 hover:text-red-800 transition"
                title="Sil"
              >
                ❌
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && form && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md space-y-4">
            <h2
              className="text-xl font-semibold"
              style={{ color: 'oklch(0.39 0.16 143.2)' }}
            >
              {selectedAddress ? 'Adresi Düzenle' : 'Yeni Adres Ekle'}
            </h2>

            <input
              name="name"
              value={form.name}
              onChange={handleInputChange}
              placeholder="Adres Başlığı"
              className="w-full px-3 py-2 rounded shadow-md focus:outline-none"
            />
            {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}

            <input
              name="district"
              value={form.district}
              onChange={handleInputChange}
              placeholder="Mahalle"
              className="w-full px-3 py-2 rounded shadow-md focus:outline-none"
            />
            {errors.district && <p className="text-red-500 text-sm">{errors.district}</p>}

            <input
              name="street"
              value={form.street}
              onChange={handleInputChange}
              placeholder="Cadde"
              className="w-full px-3 py-2 rounded shadow-md focus:outline-none"
            />
            {errors.street && <p className="text-red-500 text-sm">{errors.street}</p>}

            <input
              name="buildingNo"
              value={form.buildingNo}
              onChange={handleInputChange}
              placeholder="Bina No"
              className="w-full px-3 py-2 rounded shadow-md focus:outline-none"
            />
            {errors.buildingNo && <p className="text-red-500 text-sm">{errors.buildingNo}</p>}

            <textarea
              name="address_"
              value={form.address_}
              onChange={handleInputChange}
              placeholder="Adres Detayı"
              className="w-full px-3 py-2 rounded shadow-md min-h-[200px] focus:outline-none"
            />
            {errors.address_ && <p className="text-red-500 text-sm">{errors.address_}</p>}

            <div className="flex justify-end gap-4 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded border border-gray-400 hover:bg-gray-100 transition"
              >
                Kapat
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded text-white bg-green-600 hover:bg-green-700 transition"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && selectedAddress && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md space-y-4 text-center">
            <p className="text-lg font-semibold text-gray-800">
              Bu adresi silmek istediğinizden emin misiniz?
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded border border-gray-400 hover:bg-gray-100 transition"
              >
                Hayır
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded text-white bg-red-600 hover:bg-red-700 transition"
              >
                Evet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
