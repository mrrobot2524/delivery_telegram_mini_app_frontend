// src/pages/CartPage.jsx
import React, { useState, useEffect } from "react";
import { apiFetch } from "../api/client";
import CartDetails from "../components/CartDetails";
import { useTheme } from "../contexts/ThemeContext";

export default function CartPage({ initData }) {
  const { theme } = useTheme();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initData) {
      loadCart(initData);
    }
  }, [initData]);

  async function loadCart(currentInitData) {
    try {
      setLoading(true);
      const data = await apiFetch("/api/orders/cart/", {
        initData: currentInitData,
      });
      
      // Обработка нового формата {cart, active_order}
      if (data && data.cart !== undefined) {
        setCart(data.cart || null);
      } else {
        // Старый формат - прямо корзина
        setCart(data || null);
      }
    } catch (err) {
      console.error("Error loading cart:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleChangeItemQuantity(itemId, action) {
    if (!initData) return;
    try {
      await apiFetch("/api/orders/cart/item/", {
        initData,
        method: "PATCH",
        body: { item_id: itemId, action },
      });
      loadCart(initData);
    } catch (err) {
      console.error("Error changing item quantity:", err);
    }
  }

  async function handleCancelOrder(orderId) {
    if (!initData) return;
    try {
      await apiFetch(`/api/orders/${orderId}/cancel/`, {
        initData,
        method: "POST",
      });
      loadCart(initData);
    } catch (err) {
      console.error("Error canceling order:", err);
    }
  }

  async function handleCancelItem(itemId) {
    if (!initData) return;
    try {
      await apiFetch("/api/orders/cart/item/", {
        initData,
        method: "DELETE",
        body: { item_id: itemId },
      });
      loadCart(initData);
    } catch (err) {
      console.error("Error canceling item:", err);
    }
  }

  if (loading) {
    return (
      <div className={`flex justify-center items-center h-screen ${
        theme === 'light' 
          ? 'bg-gradient-to-b from-gray-50 to-gray-100' 
          : 'bg-gradient-to-b from-gray-900 to-black'
      }`}>
        <div className="relative">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-500/30 border-t-red-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-600 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      theme === 'light' 
        ? 'bg-gradient-to-b from-gray-50 to-gray-100 text-gray-900' 
        : 'bg-gradient-to-b from-gray-900 to-black text-white'
    }`}>
      <div className="p-6 max-w-md mx-auto">
        {/* Заголовок с иконкой */}
        <div className="flex items-center gap-3 mb-6">
          <div className={`p-3 rounded-2xl ${
            theme === 'light'
              ? 'bg-gradient-to-br from-red-100 to-red-50 shadow-lg shadow-red-500/10'
              : 'bg-gradient-to-br from-red-500/20 to-red-600/10'
          }`}>
            <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold">Корзина</h1>
            {cart && cart.items && cart.items.length > 0 && (
              <p className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                {cart.items.length} {cart.items.length === 1 ? 'товар' : cart.items.length < 5 ? 'товара' : 'товаров'}
              </p>
            )}
          </div>
        </div>
        
        <CartDetails
          cart={cart}
          theme={theme}
          onChangeItemQuantity={handleChangeItemQuantity}
          onCancelOrder={handleCancelOrder}
          onCancelItem={handleCancelItem}
        />
      </div>
    </div>
  );
}