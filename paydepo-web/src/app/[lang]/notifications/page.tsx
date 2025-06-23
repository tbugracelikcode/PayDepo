"use client";

import { useEffect, useState } from "react";
import { Notification } from "@/types/models";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      const userType = localStorage.getItem("userType");
      const param =
        userType === "bayii"
          ? `currentAccountCardId=${user.id}`
          : `userId=${user.id}`;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Notifications`
      );
      const data: Notification[] = await res.json();

      const filtered = data
        .filter((n) => n[param.split("=")[0] as keyof Notification] === user.id)
        .sort(
          (a, b) =>
            new Date(b.date_).getTime() - new Date(a.date_).getTime()
        );

      setNotifications(filtered);
    } catch (err) {
      console.error("Bildirimler alınamadı:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notification: Notification) => {
    const updated = {
      ...notification,
      isViewed: true,
      isViewedDate: new Date().toISOString(),
    };

    await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Notifications/${notification.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      }
    );

    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? updated : n))
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold mb-8 text-center text-green-800 shadow-sm">
        Bildirimler
      </h1>

      {loading ? (
        <p className="text-center text-gray-500">Yükleniyor...</p>
      ) : notifications.length === 0 ? (
        <p className="text-center text-gray-500">Hiç bildiriminiz yok.</p>
      ) : (
        <div className="space-y-5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl shadow-md px-6 py-4 transition-all duration-200 bg-gradient-to-br ${
                n.isViewed
                  ? "from-gray-100 to-gray-200 opacity-80"
                  : "from-green-50 to-green-100 border border-green-600"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <div className="text-gray-800 text-sm sm:text-base break-words whitespace-pre-line w-full sm:max-w-[80%]">
                  {n.messageText}
                </div>
                {!n.isViewed && (
                  <button
                    onClick={() => markAsRead(n)}
                    className="w-fit px-4 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded shadow whitespace-nowrap"
                  >
                    Okundu olarak işaretle
                  </button>
                )}
              </div>
              <p className="mt-3 text-xs text-right text-gray-500 italic">
                {new Intl.DateTimeFormat("tr-TR", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                }).format(new Date(n.date_))}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
