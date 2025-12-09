import React, { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function Cart({ cart, loadingCart, onCheckout }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (loadingCart || !cart) return null;

  const itemsTotal = cart.items_total_price ?? cart.total_price ?? 0;
  const deliveryPrice = cart.delivery_price ?? 0;
  const grandTotal = itemsTotal + deliveryPrice;
  const hasItems = cart.items && cart.items.length > 0 && itemsTotal > 0;

  // показываем блок только когда реально есть товары
  if (!hasItems) return null;

  return (
    <section className="right-0 bottom-12 left-0 z-30 fixed pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto px-3 pt-3 pb-4 max-w-md">
        {/* Карточка корзины с премиум дизайном */}
        <div className={`rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl ${theme === 'light'
          ? 'bg-white/95 border border-gray-200'
          : 'glass-effect gradient-border'
          }`}>
          {/* Заголовок */}
          <div className={`relative overflow-hidden py-3 px-4 ${theme === 'light'
            ? 'bg-gradient-to-r from-red-50 to-white border-b border-gray-100'
            : ''
            }`}>
            {/* Декоративная волна */}
            <svg className="absolute top-0 left-0 w-full h-2" viewBox="0 0 1200 120" preserveAspectRatio="none">
              <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25" className="fill-current text-red-500"></path>
              <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".5" className="fill-current text-red-400"></path>
              <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" className="fill-current text-red-500"></path>
            </svg>
            <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className={`font-bold text-[15px] ${theme === 'light' ? 'text-gray-800' : 'text-white'
                  }`}>{t('cart.title')}</h3>
              </div>
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className={`w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200 ${theme === 'light'
                  ? 'hover:bg-gray-100 text-gray-600'
                  : 'hover:bg-white/10 text-white'
                  }`}
                aria-label={isCollapsed ? "Развернуть корзину" : "Свернуть корзину"}
              >
                <svg className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {!isCollapsed && (
            <>
              <div className="px-4 pt-3 pb-2">
                <div className={`flex justify-between items-center text-[14px] mb-2 ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'
                  }`}>
                  <span>{t('cart.itemsTotal')}</span>
                  <span className="font-semibold">{itemsTotal.toLocaleString("ru-RU")} {t('common.sum')}</span>
                </div>
                <div className={`flex justify-between items-center text-[14px] ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'
                  }`}>
                  <span>{t('cart.deliveryCost')}</span>
                  <span className={`font-semibold ${deliveryPrice === 0 ? 'text-green-500' : ''
                    }`}>
                    {deliveryPrice > 0
                      ? `${deliveryPrice.toLocaleString("ru-RU")} ${t('common.sum')}`
                      : t('common.free')}
                  </span>
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => onCheckout(null)}
                  className="w-full attractive-btn shimmer-btn py-3.5 rounded-xl font-bold text-[15px] text-white transition-all duration-200 flex items-center justify-center gap-3"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span>{t('cart.checkout')}</span>
                  <span className="bg-white/20 px-3 py-1 rounded-lg font-bold">
                    {grandTotal.toLocaleString("ru-RU")} {t('common.sum')}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}