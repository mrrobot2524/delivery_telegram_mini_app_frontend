// src/App.jsx
import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { useInitData } from "./hooks/useInitData";
import { useTheme } from "./contexts/ThemeContext";
import { apiFetch } from "./api/client";
import MenuPage from "./pages/MenuPage";
import OrdersPage from "./pages/OrdersPage";
import FavoritesPage from "./pages/FavoritesPage";
import ProfilePage from "./pages/ProfilePage";
import BottomNav from "./components/BottomNav";
import ProductModal from "./components/ProductModal";

function AppInner() {
  const initData = useInitData();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState("menu");
  const navigate = useNavigate();
  
  // Для передачи в FavoritesPage
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Количество товаров в корзине и избранном
  const [cartCount, setCartCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);

  // Загрузка количества товаров
  const loadCounts = useCallback(async () => {
    console.log('[App] loadCounts called');
    if (!initData) return;
    
    try {
      // Загружаем корзину
      const cartResponse = await apiFetch("/api/orders/cart/", { initData });
      
      // Считаем товары в корзине + активные заказы
      let count = 0;
      
      // Товары в корзине
      if (cartResponse?.cart?.items?.length) {
        count += cartResponse.cart.items.length;
      } else if (cartResponse?.items?.length) {
        count += cartResponse.items.length;
      }
      
      // Активные заказы
      if (cartResponse?.active_orders?.length) {
        count += cartResponse.active_orders.length;
      }
      
      setCartCount(count);
      
      // Загружаем избранное
      const favData = await apiFetch("/api/favorites/", { initData });
      if (favData?.favorites?.length) {
        setFavoritesCount(favData.favorites.length);
      }
    } catch (err) {
      // Не сбрасываем при ошибке
      console.error('[App] Error in loadCounts:', err);
    }
  }, [initData]);

  // Загружаем счётчики когда initData появится
  useEffect(() => {
    console.log("[App] initData changed:", !!initData);
    if (initData) {
      loadCounts();
    }
  }, [initData, loadCounts]);
  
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
    // Обновляем счётчики при переключении вкладок
    loadCounts();
  };

  return (
    <div className={`pb-14 min-h-screen transition-colors duration-300 ${
      theme === 'light' ? 'bg-gray-100 text-gray-900' : 'bg-slate-900 text-slate-50'
    }`}>
      {activeTab === "menu" && (
        <MenuPage 
          initData={initData} 
        />
      )}
      {activeTab === "cart" && <OrdersPage initData={initData} />}

      {activeTab === "favorites" && (
        <FavoritesPage 
          initData={initData} 
          onOpenProduct={handleOpenProduct}
        />
      )}
      
      {activeTab === "profile" && (
        <ProfilePage 
          initData={initData}
        />
      )}
      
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
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}