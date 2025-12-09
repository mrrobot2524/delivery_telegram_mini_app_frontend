import React, { useState } from "react";
import { getMediaUrl } from "../api/client";
import { useLanguage } from "../contexts/LanguageContext";

export default function ProductModal({
  isOpen,
  product,
  cartItem,
  onAddOnce,
  onChangeQuantity,
  onClose,
  onOpenCheckout,
}) {
  const { t } = useLanguage();
  const [imageLoaded, setImageLoaded] = useState(false);

  if (!isOpen || !product) return null;

  const quantity = cartItem?.quantity || 0;
  const isInCart = quantity > 0;

  return (
    <>
      <div
        className="hidden md:block fixed inset-0 bg-black/80 z-40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="z-50 fixed inset-0 flex flex-col bg-black md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md md:h-[85vh] md:rounded-3xl md:overflow-hidden md:shadow-2xl md:border md:border-gray-800">
        {/* Верхний бар */}
        <div className="relative flex justify-between items-center bg-gradient-to-r from-red-900 via-red-800 to-red-900 px-4 pt-3 pb-3 text-white">
          {/* Декоративная волна */}
          <svg className="absolute bottom-0 left-0 w-full h-2" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" className="fill-black/30" />
          </svg>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[15px] tracking-wide">KYOTO SUSHI</span>
              <span className="text-[11px] text-red-200/80">{t('nav.menu')}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex justify-center items-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full w-10 h-10 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Контент */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {/* Изображение с градиентом */}
          <div className="relative">
            {product.image ? (
              <div className="relative w-full aspect-square bg-gradient-to-b from-gray-900 to-black">
                {!imageLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
                  </div>
                )}
                <img
                  src={getMediaUrl(product.image)}
                  alt={product.name}
                  onLoad={() => setImageLoaded(true)}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                />
                {/* Градиент снизу */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />

                {/* Бейдж категории */}
                {product.category?.name && (
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 bg-red-600/90 backdrop-blur-sm rounded-full text-xs font-medium text-white">
                      {product.category.name}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                <svg className="w-20 h-20 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* Информация о продукте */}
          <div className="px-4 py-5 -mt-6 relative z-10">
            {/* Название и цена */}
            <div className="flex justify-between items-start mb-4">
              <h1 className="font-bold text-2xl text-white flex-1 pr-4">
                {product.name}
              </h1>
              <div className="text-right">
                {product.has_promotion ? (
                  <div className="flex flex-col items-end gap-1">
                    {/* Бейдж акции */}
                    <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-lg shadow-lg shadow-orange-500/50 animate-pulse">
                      <span className="text-xs">🔥</span>
                      <span className="text-xs font-extrabold text-white drop-shadow-md">
                        {product.promotion_info?.discount_type === 'percentage'
                          ? `-${product.promotion_info.discount_value}%`
                          : t('promotions.sale')
                        }
                      </span>
                    </div>
                    {/* Старая цена */}
                    <div className="text-sm text-gray-400 line-through font-medium">
                      {product.price?.toLocaleString("ru-RU")} {t('common.sum')}
                    </div>
                    {/* Новая цена */}
                    <div className="flex items-baseline gap-1">
                      <span className="font-bold text-3xl text-red-500 drop-shadow-md">
                        {product.discounted_price?.toLocaleString("ru-RU")}
                      </span>
                      <span className="text-sm text-gray-400">{t('common.sum')}</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="font-bold text-2xl text-red-500">
                      {product.price?.toLocaleString("ru-RU")}
                    </div>
                    <div className="text-xs text-gray-400">{t('common.sum')}</div>
                  </>
                )}
              </div>
            </div>

            {/* Описание */}
            {product.description && (
              <div className="mb-5">
                <p className="text-[15px] text-gray-300 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Дополнительная информация */}
            <div className="bg-gray-800/50 rounded-2xl p-4 border border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-900/30 flex items-center justify-center">
                  <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm text-gray-400">{t('product.preparationTime')}</div>
                  <div className="text-white font-medium">{t('product.preparationTimeValue')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Нижняя панель */}
        <div className="bg-gradient-to-t from-gray-900 to-gray-900/95 border-t border-gray-800 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {isInCart ? (
            // Контроль количества + кнопка оформления
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center justify-center bg-gray-800 rounded-xl py-2">
                  <button
                    type="button"
                    onClick={() => onChangeQuantity(cartItem.id, -1)}
                    className="w-12 h-12 flex items-center justify-center text-white text-2xl font-bold hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </button>
                  <span className="w-16 text-center text-white font-bold text-xl">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeQuantity(cartItem.id, 1)}
                    className="w-12 h-12 flex items-center justify-center text-white text-2xl font-bold hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
                <div className="text-right">
                  <div className="text-gray-400 text-xs">{t('cart.total')}</div>
                  <div className="text-white font-bold text-lg">
                    {((product.discounted_price || product.price) * quantity).toLocaleString("ru-RU")} {t('common.sum')}
                  </div>
                </div>
              </div>
              {/* Кнопка оформления */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  console.log('ProductModal: Checkout button clicked', { product, onOpenCheckout: !!onOpenCheckout });
                  if (onOpenCheckout) {
                    onOpenCheckout(product);
                  }
                }}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 py-4 rounded-xl font-bold text-[16px] text-white text-center shadow-lg shadow-red-900/30 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                {t('product.orderNow')} • {((product.discounted_price || product.price) * quantity).toLocaleString("ru-RU")} {t('common.sum')}
              </button>
            </div>
          ) : (
            // Кнопка добавления и оформления
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                console.log('ProductModal: Add to cart button clicked', { product, onOpenCheckout: !!onOpenCheckout });
                if (onOpenCheckout) {
                  onOpenCheckout(product);
                }
              }}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 py-4 rounded-xl font-bold text-[16px] text-white text-center shadow-lg shadow-red-900/30 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {t('product.addToCart')} • {(product.discounted_price || product.price)?.toLocaleString("ru-RU")} {t('common.sum')}
            </button>
          )}
        </div>
      </div>
    </>
  );
}