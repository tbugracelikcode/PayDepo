"use client";

import { useEffect, useState, ChangeEvent } from "react";
import type { CurrentAccountCard, User } from "@/types/models";

type Props = {
  user: { id: string };
  onClose: () => void;
};

type FormType = (CurrentAccountCard | User) & {
  userPassword?: string;
  code?: string;
};

export default function UserInfoModal({ user, onClose }: Props) {
  const [form, setForm] = useState<FormType | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanged, setHasChanged] = useState(false);
  const userType = typeof window !== "undefined" ? localStorage.getItem("userType") : null;

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const apiUrl =
          userType === "bayii"
            ? `/api/CurrentAccountCards/${user.id}`
            : `/api/Users/${user.id}`;

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${apiUrl}`);
        const data = await res.json();
        setForm(data);
      } catch {
        alert("Kullanıcı bilgileri alınamadı.");
        onClose();
      }
    };

    fetchDetails();
  }, [user.id, userType, onClose]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => (prev ? { ...prev, [name]: value } : prev));
    setHasChanged(true);
  };

  const handleSave = async () => {
    if (!form || !hasChanged) return;

    try {
      const [users, accounts]: [User[], CurrentAccountCard[]] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Users`).then((res) => res.json()),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/CurrentAccountCards`).then((res) =>
          res.json()
        ),
      ]);

      const duplicate = [...users, ...accounts].some(
        (x) => x.id !== form.id && x.userName === form.userName
      );

      if (duplicate) {
        alert("Bu kullanıcı adı zaten kullanımda.");
        return;
      }

      const payload = {
        userName: form.userName,
        userPassword: form.userPassword,
      };

      const updateUrl =
        userType === "bayii"
          ? `/api/CurrentAccountCards/${form.id}`
          : `/api/Users/${form.id}`;

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${updateUrl}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...payload }),
      });

      if (res.ok) {
        alert("Bilgiler güncellendi. Lütfen tekrar giriş yapınız.");
        localStorage.removeItem("user");
        localStorage.removeItem("userType");
        window.dispatchEvent(new Event("user-login"));
        window.location.href = "/tr/login";
      } else {
        alert("Güncelleme başarısız.");
      }
    } catch {
      alert("Sunucuya ulaşılamadı.");
    }
  };

  if (!form) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-100 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded shadow-lg">
          <p className="text-center">Kullanıcı bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
  <div className="fixed inset-0 bg-black bg-opacity-100 flex items-center justify-center z-50 px-4">
    <div className="bg-white p-6 rounded shadow-lg w-full max-w-xl space-y-4 relative">
      <h2
        className="text-[22px] font-bold"
        style={{ color: "oklch(0.39 0.16 143.2)" }}
      >
        Kullanıcı Bilgileri
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          name="userName"
          value={form.userName || ""}
          onChange={handleChange}
          disabled={!isEditing}
          className={`p-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            !isEditing ? "bg-gray-100 text-gray-500 opacity-75 cursor-not-allowed" : ""
          }`}
          placeholder="Kullanıcı Adı"
        />
        <input
          name="userPassword"
          value={form.userPassword || ""}
          onChange={handleChange}
          disabled={!isEditing}
          type="password"
          className={`p-2 rounded border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            !isEditing ? "bg-gray-100 text-gray-500 opacity-75 cursor-not-allowed" : ""
          }`}
          placeholder="Şifre"
        />
      </div>

      <div className="flex justify-end gap-4 flex-wrap">
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="text-white px-4 py-2 rounded transition"
            style={{
              border: "0px solid black",
              backgroundImage: "linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundImage =
                "linear-gradient(rgb(32,189,62), rgb(0,94,33))";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundImage =
                "linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            Değiştir
          </button>
        ) : (
          <button
            onClick={handleSave}
            className="text-white px-4 py-2 rounded transition"
            style={{
              border: "0px solid black",
              backgroundImage: "linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundImage =
                "linear-gradient(rgb(32,189,62), rgb(0,94,33))";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundImage =
                "linear-gradient(rgb(0, 147, 28), rgb(0, 68, 24))";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            Kaydet
          </button>
        )}
        <button
          onClick={onClose}
          className="text-white px-4 py-2 rounded transition"
          style={{
            border: "0px solid black",
            backgroundImage: "linear-gradient(rgb(160, 160, 160), rgb(80, 80, 80))",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundImage =
              "linear-gradient(rgb(190,190,190), rgb(100,100,100))";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundImage =
              "linear-gradient(rgb(160, 160, 160), rgb(80, 80, 80))";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          Kapat
        </button>
      </div>
    </div>
  </div>
);

}
