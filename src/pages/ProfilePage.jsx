// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from "react";
import { apiFetch, getMediaUrl } from "../api/client";
import { useTheme } from "../contexts/ThemeContext";

// Статусы заказов
const STATUS_LABELS = {
  new: { text: "Новый", color: "bg-blue-500" },
  preparing: { text: "Готовится", color: "bg-yellow-500" },
  delivering: { text: "Доставляется", color: "bg-orange-500" },
  done: { text: "Доставлен", color: "bg-green-500" },
  canceled: { text: "Отменён", color: "bg-red-500" },
  cancelled: { text: "Отменён", color: "bg-red-500" },
};

export default function ProfilePage({ initData }) {
  const { theme } = useTheme();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active");
  const [cancelingOrder, setCancelingOrder] = useState(null);

  useEffect(() => {
    if (initData) {
      loadUserProfile(initData);
    }
  }, [initData]);

  async function loadUserProfile(currentInitData) {
    try {
      setLoading(true);
      const data = await apiFetch("/api/telegram/profile/", {
        initData: currentInitData,
      });
      console.log('[ProfilePage] Loaded user data:', data);
      setUserData(data);
    } catch (error) {
      console.error("Error loading user profile:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelOrder(orderId) {
    if (!confirm("Вы уверены, что хотите отменить заказ?")) return;
    
    try {
      setCancelingOrder(orderId);
      await apiFetch("/api/orders/cancel_order/", {
        initData,
        method: "POST",
        body: { order_id: orderId },
      });
      console.log('[ProfilePage] Order cancelled, reloading profile');
      // Перезагружаем профиль
      await loadUserProfile(initData);
    } catch (error) {
      console.error("Error canceling order:", error);
      alert("Ошибка при отмене заказа");
    } finally {
      setCancelingOrder(null);
    }
  }

  if (loading) {
    return (
      <div className={`flex flex-col justify-center items-center h-screen transition-colors duration-300 ${
        theme === 'light' 
          ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
          : 'bg-gradient-to-br from-gray-900 to-black'
      }`}>
        <div className="relative">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-500/30 border-t-red-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        </div>
        <p className={`mt-4 text-sm ${
          theme === 'light' ? 'text-gray-500' : 'text-gray-400'
        }`}>Загрузка профиля...</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className={`flex flex-col justify-center items-center h-screen transition-colors duration-300 ${
        theme === 'light' 
          ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
          : 'bg-gradient-to-br from-gray-900 to-black'
      }`}>
        <div className={`p-4 rounded-2xl ${
          theme === 'light' ? 'bg-red-100' : 'bg-red-500/20'
        }`}>
          <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className={`mt-4 font-medium ${
          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
        }`}>Ошибка загрузки данных</p>
      </div>
    );
  }

  const activeOrders = userData.active_orders || [];
  const ordersHistory = userData.orders_history || [];

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-300 ${
      theme === 'light' 
        ? 'bg-gradient-to-br from-gray-50 to-gray-100 text-gray-900' 
        : 'bg-gradient-to-br from-gray-900 to-black text-white'
    }`}>
      <div className="max-w-md mx-auto px-4 pt-6">
        {/* Заголовок */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className={`p-3 rounded-2xl ${
            theme === 'light'
              ? 'bg-gradient-to-br from-red-100 to-red-50'
              : 'bg-gradient-to-br from-red-500/20 to-red-600/10'
          }`}>
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold">Профиль</h1>
        </div>
        
        {/* Информация о пользователе */}
        <div className={`rounded-3xl p-5 mb-4 transition-colors duration-300 ${
          theme === 'light' 
            ? 'bg-white shadow-lg shadow-gray-200/50' 
            : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
        }`}>
          <div className="flex items-center">
            {userData.photo_url ? (
              <div className="relative">
                <img 
                  src={userData.photo_url} 
                  alt="Avatar" 
                  className="w-20 h-20 rounded-2xl mr-4 object-cover shadow-lg"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
              </div>
            ) : (
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mr-4 shadow-lg shadow-red-500/30">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
              </div>
            )}
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {userData.first_name || ''} {userData.last_name || ''}
              </h2>
              {userData.username && (
                <p className={`text-sm mt-1 ${
                  theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>@{userData.username}</p>
              )}
              {userData.phone_number && (
                <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm ${
                  theme === 'light' 
                    ? 'bg-gray-100 text-gray-600' 
                    : 'bg-gray-700/50 text-gray-300'
                }`}>
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {userData.phone_number}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Статистика */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className={`rounded-2xl p-4 text-center transition-colors duration-300 ${
            theme === 'light' 
              ? 'bg-white shadow-lg shadow-gray-200/50' 
              : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          }`}>
            <div className={`w-12 h-12 mx-auto mb-2 rounded-xl flex items-center justify-center ${
              theme === 'light' ? 'bg-orange-100' : 'bg-orange-500/20'
            }`}>
              <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div className="text-2xl font-bold text-orange-500">{userData.stats?.orders_count || 0}</div>
            <div className={`text-sm mt-1 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Заказов</div>
          </div>
          <div className={`rounded-2xl p-4 text-center transition-colors duration-300 ${
            theme === 'light' 
              ? 'bg-white shadow-lg shadow-gray-200/50' 
              : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          }`}>
            <div className={`w-12 h-12 mx-auto mb-2 rounded-xl flex items-center justify-center ${
              theme === 'light' ? 'bg-red-100' : 'bg-red-500/20'
            }`}>
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div className="text-2xl font-bold text-red-500">{userData.stats?.favorites_count || 0}</div>
            <div className={`text-sm mt-1 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Избранное</div>
          </div>
        </div>

        {/* Табы заказов */}
        <div className={`flex gap-2 mb-4 p-1.5 rounded-2xl ${
          theme === 'light' ? 'bg-gray-200/70' : 'bg-gray-800/50'
        }`}>
          <button
            onClick={() => setActiveTab("active")}
            className={
              "flex-1 py-2.5 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 " +
              (activeTab === "active"
                ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30"
                : theme === 'light'
                  ? "text-gray-600 hover:bg-gray-300/50"
                  : "text-gray-400 hover:bg-gray-700/50")
            }
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Активные
            {activeOrders.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                activeTab === "active" 
                  ? 'bg-white/20' 
                  : theme === 'light' ? 'bg-gray-300' : 'bg-gray-600'
              }`}>
                {activeOrders.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={
              "flex-1 py-2.5 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 " +
              (activeTab === "history"
                ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30"
                : theme === 'light'
                  ? "text-gray-600 hover:bg-gray-300/50"
                  : "text-gray-400 hover:bg-gray-700/50")
            }
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            История
          </button>
        </div>

        {/* Список заказов */}
        <div className="space-y-3">
          {activeTab === "active" ? (
            activeOrders.length === 0 ? (
              <div className={`text-center py-12 rounded-2xl ${
                theme === 'light' 
                  ? 'bg-white shadow-lg shadow-gray-200/50' 
                  : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
              }`}>
                <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                  theme === 'light' ? 'bg-gray-100' : 'bg-gray-700/50'
                }`}>
                  <svg className={`w-8 h-8 ${
                    theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className={`font-medium ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>Нет активных заказов</p>
                <p className={`text-sm mt-1 ${
                  theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                }`}>Закажите что-нибудь вкусное!</p>
              </div>
            ) : (
              activeOrders.map((order) => (
                <OrderCard
                  key={`${order.id}-${order.status}`}
                  order={order}
                  theme={theme}
                  onCancel={handleCancelOrder}
                  cancelingOrder={cancelingOrder}
                  showCancelButton={true}
                />
              ))
            )
          ) : (
            ordersHistory.length === 0 ? (
              <div className={`text-center py-12 rounded-2xl ${
                theme === 'light' 
                  ? 'bg-white shadow-lg shadow-gray-200/50' 
                  : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
              }`}>
                <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                  theme === 'light' ? 'bg-gray-100' : 'bg-gray-700/50'
                }`}>
                  <svg className={`w-8 h-8 ${
                    theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className={`font-medium ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>История заказов пуста</p>
                <p className={`text-sm mt-1 ${
                  theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                }`}>Здесь будут ваши завершённые заказы</p>
              </div>
            ) : (
              ordersHistory.map((order) => (
                <OrderCard
                  key={`${order.id}-${order.status}`}
                  order={order}
                  theme={theme}
                  showCancelButton={false}
                />
              ))
            )
          )}
        </div>
      </div>
    </div>
  );
}

// Компонент карточки заказа
function OrderCard({ order, theme, onCancel, cancelingOrder, showCancelButton }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const statusInfo = STATUS_LABELS[order.status] || { text: order.status, color: "bg-gray-500" };
  
  // Debug logging
  useEffect(() => {
    console.log(`[OrderCard #${order.id}] Rendered, expanded:`, isExpanded);
  }, [isExpanded, order.id]);
  
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`rounded-2xl overflow-hidden transition-colors duration-300 ${
      theme === 'light' 
        ? 'bg-white shadow-lg shadow-gray-200/50' 
        : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
    }`}>
      {/* Заголовок заказа */}
      <div 
        className="p-4 flex items-center justify-between cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-bold ${
              theme === 'light' ? 'text-gray-900' : 'text-white'
            }`}>Заказ #{order.id}</span>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-medium text-white ${statusInfo.color}`}>
              {statusInfo.text}
            </span>
          </div>
          <div className={`text-sm mt-1.5 flex items-center gap-1 ${
            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {formatDate(order.created_at)}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-bold text-red-500">
            {order.total_price?.toLocaleString('ru-RU')} сум
          </span>
          <div className={`p-1.5 rounded-lg transition-colors ${
            theme === 'light' ? 'bg-gray-100' : 'bg-gray-700/50'
          }`}>
            <svg 
              className={`w-5 h-5 transition-transform duration-200 ${
                theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              } ${isExpanded ? 'rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Развёрнутая информация */}
      {isExpanded && (
        <div className={`border-t p-4 ${
          theme === 'light' ? 'border-gray-100 bg-gray-50/50' : 'border-gray-700/50'
        }`}>
          {/* Товары */}
          <div className="space-y-3 mb-4">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                {item.product?.image && (
                  <img 
                    src={getMediaUrl(item.product.image)} 
                    alt={item.product.name}
                    className="w-12 h-12 rounded-xl object-cover shadow-md"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className={`font-medium truncate ${
                    theme === 'light' ? 'text-gray-800' : 'text-white'
                  }`}>{item.product?.name}</div>
                  <div className={`text-sm ${
                    theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    {item.quantity} × {item.price?.toLocaleString('ru-RU')} сум
                  </div>
                </div>
                <div className={`font-medium ${
                  theme === 'light' ? 'text-gray-800' : 'text-white'
                }`}>
                  {(item.quantity * item.price)?.toLocaleString('ru-RU')} сум
                </div>
              </div>
            ))}
          </div>

          {/* Адрес */}
          {order.address_text && (
            <div className={`flex items-start gap-2 mb-3 p-3 rounded-xl ${
              theme === 'light' ? 'bg-white' : 'bg-gray-800/50'
            }`}>
              <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className={`text-sm ${
                theme === 'light' ? 'text-gray-600' : 'text-gray-300'
              }`}>{order.address_text}</span>
            </div>
          )}

          {/* Тип доставки */}
          <div className={`flex items-center gap-2 mb-4 ${
            theme === 'light' ? 'text-gray-600' : 'text-gray-400'
          }`}>
            {order.delivery_type === 'pickup' ? (
              <>
                <div className={`p-2 rounded-lg ${
                  theme === 'light' ? 'bg-green-100' : 'bg-green-500/20'
                }`}>
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <span className="text-sm font-medium">Самовывоз</span>
              </>
            ) : (
              <>
                <div className={`p-2 rounded-lg ${
                  theme === 'light' ? 'bg-blue-100' : 'bg-blue-500/20'
                }`}>
                  <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                <span className="text-sm font-medium">Доставка</span>
              </>
            )}
          </div>

          {/* Кнопка отмены */}
          {showCancelButton && ['new', 'preparing', 'delivering'].includes(order.status) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCancel(order.id);
              }}
              disabled={cancelingOrder === order.id}
              className={`w-full py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                theme === 'light'
                  ? 'bg-red-50 border border-red-200 text-red-600 hover:bg-red-100'
                  : 'bg-red-900/30 border border-red-700/50 text-red-400 hover:bg-red-900/50'
              } disabled:opacity-50`}
            >
              {cancelingOrder === order.id ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-400/30 border-t-red-400"></div>
                  Отмена...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Отменить заказ
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}