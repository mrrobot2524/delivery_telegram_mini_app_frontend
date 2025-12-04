// src/components/BottomNav.jsx
import React from "react";
import {
  HiOutlineSquares2X2,
  HiOutlineHeart,
  HiOutlineUser,
} from "react-icons/hi2";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { useTheme } from "../contexts/ThemeContext";

export default function BottomNav({ activeTab = "menu", onChange, cartCount = 0, favoritesCount = 0 }) {
  const { theme } = useTheme();
  const isActive = (tab) => activeTab === tab;

  return (
    <nav className={`right-0 bottom-0 left-0 z-20 fixed pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-all duration-300 ${
      theme === 'light'
        ? 'bg-white/95 border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]'
        : 'bg-gray-900/95 border-t border-gray-800/50 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]'
    }`}>
      <div className="flex justify-around items-center mx-auto px-2 py-2 max-w-md">
        {/* Меню */}
        <button
          type="button"
          onClick={() => onChange?.("menu")}
          className={`relative flex flex-col justify-center items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300 ${
            isActive("menu") 
              ? theme === 'light' 
                ? 'bg-red-50' 
                : 'bg-red-500/10'
              : 'hover:bg-gray-100/50 dark:hover:bg-white/5'
          }`}
        >
          {isActive("menu") && (
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-red-500 to-red-400 rounded-full"></div>
          )}
          <HiOutlineSquares2X2
            className={
              "h-6 w-6 transition-all duration-300 " +
              (isActive("menu") ? "text-red-500 scale-110" : theme === 'light' ? 'text-gray-500' : 'text-gray-400')
            }
          />
          <span className={`text-[10px] transition-all duration-300 ${
            isActive("menu") 
              ? "text-red-500 font-bold" 
              : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Меню
          </span>
        </button>

        {/* Корзина / заказы */}
        <button
          type="button"
          onClick={() => onChange?.("cart")}
          className={`relative flex flex-col justify-center items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300 ${
            isActive("cart") 
              ? theme === 'light' 
                ? 'bg-red-50' 
                : 'bg-red-500/10'
              : 'hover:bg-gray-100/50 dark:hover:bg-white/5'
          }`}
        >
          {isActive("cart") && (
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-red-500 to-red-400 rounded-full"></div>
          )}
          <div className="relative">
            <HiOutlineShoppingBag
              className={
                "h-6 w-6 transition-all duration-300 " +
                (isActive("cart") ? "text-red-500 scale-110" : theme === 'light' ? 'text-gray-500' : 'text-gray-400')
              }
            />
            {cartCount > 0 && (
              <span className={`absolute -top-2 -right-2 min-w-[18px] h-[18px] flex items-center justify-center px-1 text-[10px] font-bold rounded-full ${
                theme === 'light'
                  ? 'bg-red-500 text-white shadow-sm'
                  : 'bg-red-500 text-white'
              }`}>
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </div>
          <span className={`text-[10px] transition-all duration-300 ${
            isActive("cart") 
              ? "text-red-500 font-bold" 
              : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Корзина
          </span>
        </button>

        {/* Избранное */}
        <button
          type="button"
          onClick={() => onChange?.("favorites")}
          className={`relative flex flex-col justify-center items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300 ${
            isActive("favorites") 
              ? theme === 'light' 
                ? 'bg-red-50' 
                : 'bg-red-500/10'
              : 'hover:bg-gray-100/50 dark:hover:bg-white/5'
          }`}
        >
          {isActive("favorites") && (
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-red-500 to-red-400 rounded-full"></div>
          )}
          <div className="relative">
            <HiOutlineHeart
              className={
                "h-6 w-6 transition-all duration-300 " +
                (isActive("favorites") ? "text-red-500 scale-110" : theme === 'light' ? 'text-gray-500' : 'text-gray-400')
              }
            />
            {favoritesCount > 0 && (
              <span className={`absolute -top-2 -right-2 min-w-[18px] h-[18px] flex items-center justify-center px-1 text-[10px] font-bold rounded-full ${
                theme === 'light'
                  ? 'bg-red-500 text-white shadow-sm'
                  : 'bg-red-500 text-white'
              }`}>
                {favoritesCount > 99 ? '99+' : favoritesCount}
              </span>
            )}
          </div>
          <span className={`text-[10px] transition-all duration-300 ${
            isActive("favorites") 
              ? "text-red-500 font-bold" 
              : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Избранное
          </span>
        </button>

        {/* Профиль */}
        <button
          type="button"
          onClick={() => onChange?.("profile")}
          className={`relative flex flex-col justify-center items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300 ${
            isActive("profile") 
              ? theme === 'light' 
                ? 'bg-red-50' 
                : 'bg-red-500/10'
              : 'hover:bg-gray-100/50 dark:hover:bg-white/5'
          }`}
        >
          {isActive("profile") && (
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-red-500 to-red-400 rounded-full"></div>
          )}
          <HiOutlineUser
            className={
              "h-6 w-6 transition-all duration-300 " +
              (isActive("profile") ? "text-red-500 scale-110" : theme === 'light' ? 'text-gray-500' : 'text-gray-400')
            }
          />
          <span className={`text-[10px] transition-all duration-300 ${
            isActive("profile") 
              ? "text-red-500 font-bold" 
              : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Профиль
          </span>
        </button>
      </div>
    </nav>
  );
}
