import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { QueryClientProvider } from '@tanstack/react-query';
import { useInitData } from "./hooks/useInitData";
import { useTheme } from "./contexts/ThemeContext";
import { apiFetch } from "./api/client";
import { queryClient } from "./config/queryClient";
import { useAppPolling } from "./hooks/useAppPolling";
import MenuPage from "./pages/MenuPage";
import OrdersPage from "./pages/OrdersPage";
import FavoritesPage from "./pages/FavoritesPage";
import ProfilePage from "./pages/ProfilePage";
import BottomNav from "./components/BottomNav";
import ProductModal from "./components/ProductModal";
import NotificationToast from "./components/NotificationToast";
import QRLandingPage from "./pages/QR/QRLandingPage";
import QRMenuPage from "./pages/QR/QRMenuPage";

function AppInner() {
  const initData = useInitData();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState("menu");
  const navigate = useNavigate();

  // Для передачи в FavoritesPage
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Используем глобальный хук для polling и уведомлений
  const {
    cartCount,
    favoritesCount,
    notification,
    clearNotification,
    refresh
  } = useAppPolling(initData);

  const handleOpenProduct = (product) => {
    setSelectedProduct(product);
  };

  const handleCloseProduct = () => {
    setSelectedProduct(null);
  };

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    if (tab === "menu") navigate("/");
    if (tab === "cart") navigate("/orders");
    // Обновляем данные при переключении
    refresh();
  };

  // Обработчик добавления в корзину из модалки избранного
  const handleAddToCartFromFavorites = async (productId) => {
    if (!initData) return;
    try {
      await apiFetch("/api/orders/cart/", {
        initData,
        method: "POST",
        body: { product_id: productId, quantity: 1 },
      });
      refresh(); // Обновляем счетчики
    } catch (e) {
      console.error("Error adding favorite to cart:", e);
    }
  };

  return (
    <div className={`pb-14 min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-gray-100 text-gray-900' : 'bg-slate-900 text-slate-50'
      }`}>
      {/* Контейнер для ограничения ширины на десктопах */}
      <div className="mx-auto max-w-7xl">
        {activeTab === "menu" && (
          <MenuPage
            initData={initData}
            onRefresh={refresh}
          />
        )}
        {activeTab === "cart" && (
          <OrdersPage
            initData={initData}
            onRefresh={refresh}
          />
        )}

        {activeTab === "favorites" && (
          <FavoritesPage
            initData={initData}
            onOpenProduct={handleOpenProduct}
            onRefresh={refresh}
          />
        )}

        {activeTab === "profile" && (
          <ProfilePage
            initData={initData}
          />
        )}
      </div>

      <BottomNav
        activeTab={activeTab}
        onChange={handleChangeTab}
        cartCount={cartCount}
        favoritesCount={favoritesCount}
      />

      {/* Модальное окно товара для избранных */}
      <ProductModal
        isOpen={Boolean(selectedProduct)}
        product={selectedProduct}
        onClose={handleCloseProduct}
        onAddOnce={handleAddToCartFromFavorites} // Добавляем функционал
      />

      {/* Уведомления */}
      {notification && (
        <NotificationToast
          message={notification.message}
          type={notification.type}
          onClose={clearNotification}
        />
      )}
    </div>
  );
}

import { NotificationProvider } from "./contexts/NotificationContext";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            {/* QR Menu Routes */}
            <Route path="/menu/:tableUuid" element={<QRLandingPage />} />
            <Route path="/menu/:tableUuid/catalog" element={<QRMenuPage />} />

            {/* Main App Route */}
            <Route path="/*" element={<AppInner />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </QueryClientProvider>
  );
}