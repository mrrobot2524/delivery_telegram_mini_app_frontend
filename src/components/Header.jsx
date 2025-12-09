import React from "react";
import { TbUser, TbBell, TbMenu2 } from "react-icons/tb";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function Header({
  deliveryType,
  addressText,
  onOpenOrderTypeModal,
  onOpenMenu,
  onOpenNotifications,
  notificationsCount = 0,
}) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  // Японский орнамент в виде волн
  const wavePattern = (
    <svg className="absolute top-0 left-0 w-full h-2" viewBox="0 0 1200 120" preserveAspectRatio="none">
      <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25" className="fill-current text-red-900"></path>
      <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".5" className="fill-current text-red-800"></path>
      <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" className="fill-current text-red-700"></path>
    </svg>
  );
  const typeLabel =
    deliveryType === "delivery" ? t('checkout.delivery') : t('checkout.pickup');

  const showAddress = Boolean(addressText);

  return (
    <header className={`flex justify-between items-center mb-4 py-3 px-1 relative overflow-hidden transition-all duration-300 rounded-2xl ${theme === 'light'
      ? 'bg-white/80 backdrop-blur-md shadow-lg border border-gray-100'
      : 'glass-effect'
      }`}>
      {/* Декоративная волна */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-red-400 to-red-500"></div>

      <button
        type="button"
        onClick={onOpenOrderTypeModal}
        className={`flex items-center gap-3 max-w-[70%] text-sm z-10 group ${theme === 'light' ? 'text-gray-800' : 'text-white'
          }`}
      >
        <div className="relative">
          <div className="w-11 h-11 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:shadow-red-500/50 transition-all duration-300 group-hover:scale-105">
            <TbUser className="w-5 h-5 text-white" />
          </div>
          {/* Индикатор */}
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-red-500 group-hover:text-red-400 transition-colors">{typeLabel}</span>
          {showAddress ? (
            <span className={`text-xs line-clamp-1 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              }`}>
              {addressText}
            </span>
          ) : (
            <span className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              }`}>
              {t('profile.callUs')}
            </span>
          )}
        </div>
        <svg className={`w-4 h-4 transition-colors ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'
          }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div className="flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={onOpenNotifications}
          className={`relative w-10 h-10 flex justify-center items-center rounded-xl transition-all duration-300 ${theme === 'light'
            ? 'bg-gray-100 hover:bg-red-500 text-gray-600 hover:text-white'
            : 'bg-white/10 hover:bg-red-500 text-white'
            }`}
        >
          <TbBell className="w-5 h-5" />
          {/* Бейдж уведомлений */}
          {notificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg">
              {notificationsCount > 99 ? '99+' : notificationsCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onOpenMenu}
          className={`w-10 h-10 flex justify-center items-center rounded-xl transition-all duration-300 ${theme === 'light'
            ? 'bg-gray-100 hover:bg-red-500 text-gray-600 hover:text-white'
            : 'bg-white/10 hover:bg-red-500 text-white'
            }`}
        >
          <TbMenu2 className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}