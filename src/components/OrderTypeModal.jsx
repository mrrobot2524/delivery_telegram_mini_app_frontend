import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function OrderTypeModal({
  isOpen,
  currentType,
  onSelect,
  onSelectDelivery,
  onSelectPickup,
  onClose,
}) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  if (!isOpen) return null;

  const isDelivery = currentType === "delivery";

  return (
    <div className="z-40 fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-sm">
      <div className={`shadow-2xl px-6 py-7 rounded-3xl w-[90%] max-w-sm ${theme === 'light'
          ? 'bg-white'
          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
        }`}>
        {/* Заголовок */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className={`p-3 rounded-2xl ${theme === 'light'
              ? 'bg-gradient-to-br from-red-100 to-red-50'
              : 'bg-gradient-to-br from-red-500/20 to-red-600/10'
            }`}>
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h2 className={`font-bold text-xl ${theme === 'light' ? 'text-gray-900' : 'text-white'
            }`}>
            {t('orderType.title')}
          </h2>
        </div>

        <div className="space-y-3">
          {/* Доставка */}
          <button
            type="button"
            onClick={() => {
              if (onSelectDelivery) {
                onSelectDelivery();
              } else {
                onSelect("delivery");
                onClose();
              }
            }}
            className={`w-full rounded-2xl px-5 py-4 flex items-center gap-4 transition-all duration-200 ${isDelivery
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30'
                : theme === 'light'
                  ? 'bg-gray-50 border-2 border-gray-200 text-gray-700 hover:border-red-300 hover:bg-red-50'
                  : 'bg-gray-800/50 border-2 border-gray-700 text-gray-300 hover:border-red-500/50 hover:bg-gray-800'
              }`}
          >
            <div className={`p-3 rounded-xl ${isDelivery
                ? 'bg-white/20'
                : theme === 'light' ? 'bg-white' : 'bg-gray-700/50'
              }`}>
              <svg className={`w-6 h-6 ${isDelivery ? 'text-white' : 'text-blue-500'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-[16px]">{t('checkout.delivery')}</div>
              <div className={`text-sm ${isDelivery ? 'text-white/70' : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                {t('orderType.deliveryDesc')}
              </div>
            </div>
            {isDelivery && (
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          {/* Самовывоз */}
          <button
            type="button"
            onClick={() => {
              if (onSelectPickup) {
                onSelectPickup();
              } else {
                onSelect("pickup");
                onClose();
              }
            }}
            className={`w-full rounded-2xl px-5 py-4 flex items-center gap-4 transition-all duration-200 ${!isDelivery
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30'
                : theme === 'light'
                  ? 'bg-gray-50 border-2 border-gray-200 text-gray-700 hover:border-red-300 hover:bg-red-50'
                  : 'bg-gray-800/50 border-2 border-gray-700 text-gray-300 hover:border-red-500/50 hover:bg-gray-800'
              }`}
          >
            <div className={`p-3 rounded-xl ${!isDelivery
                ? 'bg-white/20'
                : theme === 'light' ? 'bg-white' : 'bg-gray-700/50'
              }`}>
              <svg className={`w-6 h-6 ${!isDelivery ? 'text-white' : 'text-green-500'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-[16px]">{t('checkout.pickup')}</div>
              <div className={`text-sm ${!isDelivery ? 'text-white/70' : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                {t('orderType.pickupDesc')}
              </div>
            </div>
            {!isDelivery && (
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        </div>

        {/* Кнопка закрыть */}
        <button
          type="button"
          onClick={onClose}
          className={`w-full mt-5 py-3 rounded-2xl font-medium transition-colors ${theme === 'light'
              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
        >
          {t('common.close')}
        </button>
      </div>
    </div>
  );
}
