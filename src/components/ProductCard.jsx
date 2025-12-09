import React, { useState } from "react";
import { getMediaUrl } from "../api/client";
import { useToggleFavorite } from "../hooks/useApi";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function ProductCard({ product, initData, onOpenProduct, onAddToCart, onOpenCheckout, onFavoriteToggle, showLikeButton = true }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [liked, setLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // ✅ React Query мутация
  const tgInitData = initData || window.Telegram?.WebApp?.initData;
  const toggleFavoriteMutation = useToggleFavorite(tgInitData);

  const toggleLike = async (e) => {
    e.stopPropagation();
    if (toggleFavoriteMutation.isPending) return;

    // Проверяем наличие initData
    const tgInitData = initData || window.Telegram?.WebApp?.initData;
    if (!tgInitData) {
      console.warn("toggleLike: No initData available");
      return;
    }

    const newLikedState = !liked;
    setLiked(newLikedState);

    try {
      await toggleFavoriteMutation.mutateAsync(product.id);
      // React Query автоматически обновит избранное
      if (onFavoriteToggle) onFavoriteToggle();
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
      setLiked(!newLikedState); // Откатываем изменение при ошибке
    }
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();

    if (onAddToCart) {
      await onAddToCart(product.id);
    }

    if (onOpenCheckout) {
      onOpenCheckout(product);
    }
  };

  return (
    <div
      onClick={() => onOpenProduct && onOpenProduct(product)}
      className={`group relative flex flex-col rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-[1.02] ${theme === 'light'
        ? 'bg-white shadow-lg hover:shadow-xl border border-gray-100'
        : 'premium-card hover:shadow-2xl hover:shadow-red-900/20'
        }`}
    >
      {/* Изображение */}
      <div className={`relative w-full aspect-square overflow-hidden ${theme === 'light'
        ? 'bg-gradient-to-br from-gray-50 to-gray-100'
        : 'bg-gradient-to-br from-gray-800 via-gray-850 to-gray-900'
        }`}>
        {product.image ? (
          <>
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            <img
              src={getMediaUrl(product.image)}
              alt={product.name}
              onLoad={() => setImageLoaded(true)}
              className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-16 h-16 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Градиент снизу */}
        <div className={`absolute bottom-0 left-0 right-0 h-24 ${theme === 'light'
          ? 'bg-gradient-to-t from-white via-white/80 to-transparent'
          : 'bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent'
          }`} />

        {/* Кнопка избранного */}
        {showLikeButton && (
          <button
            type="button"
            onClick={toggleLike}
            disabled={toggleFavoriteMutation.isPending}
            className={`absolute top-2 right-2 w-10 h-10 flex items-center justify-center backdrop-blur-md rounded-full transition-all duration-300 hover:scale-110 z-10 ${liked
              ? 'bg-red-500/90 shadow-lg shadow-red-500/30'
              : theme === 'light'
                ? 'bg-white/80 hover:bg-red-500/90'
                : 'bg-black/40 hover:bg-red-500/90'
              }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`w-5 h-5 transition-all duration-300 ${liked
                ? "fill-white stroke-white scale-110"
                : theme === 'light'
                  ? "fill-none stroke-gray-600 group-hover:stroke-white"
                  : "fill-none stroke-white/90"
                }`}
              strokeWidth="2"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>
        )}

        {/* Цена на изображении */}
        <div className="absolute bottom-2 left-2 right-2 flex flex-col gap-1.5">
          {product.has_promotion ? (
            <>
              {/* Бейдж с процентом скидки */}
              {product.promotion_info?.discount_type === 'percentage' && (
                <div className="self-start px-2.5 py-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 backdrop-blur-sm rounded-lg shadow-lg shadow-orange-500/50 animate-pulse">
                  <span className="font-extrabold text-xs text-white drop-shadow-md">
                    🔥 -{product.promotion_info.discount_value}%
                  </span>
                </div>
              )}

              {/* Цены */}
              <div className="px-3 py-2 bg-gradient-to-r from-red-600 to-red-500 backdrop-blur-md rounded-xl shadow-xl shadow-red-500/40">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-white/60 line-through font-medium">
                    {product.price?.toLocaleString("ru-RU")} сум
                  </span>
                  <span className="font-bold text-base text-white drop-shadow-md">
                    {product.discounted_price?.toLocaleString("ru-RU")} {t('common.sum')}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="px-3 py-2 bg-gradient-to-r from-red-600 to-red-500 backdrop-blur-md rounded-xl shadow-xl shadow-red-500/40 price-pulse">
              <span className="font-bold text-base text-white drop-shadow-md">
                {product.price?.toLocaleString("ru-RU")} {t('common.sum')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Информация */}
      <div className={`flex flex-col flex-1 p-3 ${theme === 'light' ? 'bg-white' : ''
        }`}>
        <h3 className={`font-semibold text-[14px] leading-tight line-clamp-2 mb-3 min-h-[2.5rem] ${theme === 'light' ? 'text-gray-900' : 'text-white'
          }`}>
          {product.name}
        </h3>

        {/* Кнопка добавления */}
        <button
          type="button"
          onClick={handleAddToCart}
          className="w-full py-2.5 attractive-btn rounded-xl text-white text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          {t('menu.addToCart')}
        </button>
      </div>
    </div>
  );
}