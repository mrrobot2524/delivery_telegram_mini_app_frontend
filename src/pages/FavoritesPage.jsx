import React, { useState, useEffect } from "react";
import { apiFetch } from "../api/client";
import ProductCard from "../components/ProductCard";
import CheckoutModal from "../components/CheckoutModal";
import { useTheme } from "../contexts/ThemeContext";

export default function FavoritesPage({ initData, onOpenProduct }) {
  const { theme } = useTheme();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Состояние для корзины и модального окна
  const [cart, setCart] = useState(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [deliveryType, setDeliveryType] = useState("pickup");
  const [addressText, setAddressText] = useState("");
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const response = await apiFetch("/api/favorites/", { initData });
      setFavorites(response.favorites || []);
    } catch (err) {
      console.error("Failed to load favorites:", err);
      setError("Не удалось загрузить избранные товары");
    } finally {
      setLoading(false);
    }
  };

  // Добавление товара в корзину
  async function handleAddToCart(productId) {
    if (!initData) {
      console.warn("Add to cart only from Telegram Mini App");
      return;
    }
    try {
      const response = await apiFetch("/api/orders/cart/", {
        initData,
        method: "POST",
        body: { product_id: productId, quantity: 1 },
      });
      console.log('FavoritesPage: handleAddToCart response:', response);
      
      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        if (response.cart?.delivery_type) {
          setDeliveryType(response.cart.delivery_type);
        }
        if (response.cart?.address_text) {
          setAddressText(response.cart.address_text);
        }
      } else {
        setCart(response || null);
      }
    } catch (e) {
      console.error("handleAddToCart error", e);
    }
  }

  function handleOpenCheckout(product) {
    console.log('FavoritesPage: Opening checkout modal with product:', product);
    setCheckoutProduct(product);
    setIsCheckoutModalOpen(true);
  }

  function handleCloseCheckout() {
    setIsCheckoutModalOpen(false);
    setCheckoutProduct(null);
  }

  async function loadCart() {
    if (!initData) return;
    try {
      const response = await apiFetch("/api/orders/cart/", { initData });
      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
      } else {
        setCart(response || null);
      }
    } catch (e) {
      console.error("loadCart error", e);
    }
  }

  if (loading) {
    return (
      <div className={`flex flex-col justify-center items-center min-h-[60vh] transition-colors duration-300 ${
        theme === 'light' 
          ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
          : 'bg-gradient-to-br from-gray-900 to-black'
      }`}>
        <div className="relative">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-500/30 border-t-red-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
        </div>
        <p className={`mt-4 text-sm ${
          theme === 'light' ? 'text-gray-500' : 'text-gray-400'
        }`}>Загрузка избранного...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex flex-col justify-center items-center min-h-[60vh] transition-colors duration-300 ${
        theme === 'light' 
          ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
          : 'bg-gradient-to-br from-gray-900 to-black'
      }`}>
        <div className={`p-4 rounded-2xl mb-4 ${
          theme === 'light' ? 'bg-red-100' : 'bg-red-500/20'
        }`}>
          <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className={`font-medium mb-4 ${
          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
        }`}>{error}</p>
        <button
          onClick={loadFavorites}
          className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium shadow-lg shadow-red-500/30 hover:from-red-600 hover:to-red-700 transition-all duration-200 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Повторить попытку
        </button>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className={`min-h-[60vh] flex items-center justify-center px-4 ${
        theme === 'light' 
          ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
          : 'bg-gradient-to-br from-gray-900 to-black'
      }`}>
        <div className={`text-center py-12 px-6 rounded-3xl max-w-sm w-full ${
          theme === 'light' 
            ? 'bg-white shadow-lg shadow-gray-200/50' 
            : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
        }`}>
          <div className={`w-20 h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center ${
            theme === 'light' ? 'bg-red-100' : 'bg-red-500/20'
          }`}>
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className={`text-xl font-bold mb-2 ${
            theme === 'light' ? 'text-gray-800' : 'text-white'
          }`}>
            Нет избранных товаров
          </h2>
          <p className={`text-sm ${
            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Добавьте товары в избранное, нажав на сердечко в каталоге
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-300 ${
      theme === 'light' 
        ? 'bg-gradient-to-br from-gray-50 to-gray-100' 
        : 'bg-gradient-to-br from-gray-900 to-black'
    }`}>
      <div className="mx-auto px-4 py-6 max-w-md">
        {/* Заголовок */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className={`p-3 rounded-2xl ${
            theme === 'light'
              ? 'bg-gradient-to-br from-red-100 to-red-50'
              : 'bg-gradient-to-br from-red-500/20 to-red-600/10'
          }`}>
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className={`text-2xl font-bold ${
            theme === 'light' ? 'text-gray-900' : 'text-white'
          }`}>Избранное</h1>
          <span className={`px-2.5 py-1 rounded-full text-sm font-medium ${
            theme === 'light' 
              ? 'bg-red-100 text-red-600' 
              : 'bg-red-500/20 text-red-400'
          }`}>
            {favorites.length}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {favorites.map((favorite, index) => (
            <div 
              key={favorite.id}
              className="animate-fadeIn"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <ProductCard
                product={favorite.product}
                initData={initData}
                onOpenProduct={onOpenProduct}
                onAddToCart={handleAddToCart}
                onOpenCheckout={handleOpenCheckout}
                showLikeButton={true}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Модальное окно оформления заказа */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        product={checkoutProduct}
        cart={cart}
        initData={initData}
        onConfirm={() => loadCart()}
        onClose={handleCloseCheckout}
        onCartUpdated={loadCart}
      />
    </div>
  );
}