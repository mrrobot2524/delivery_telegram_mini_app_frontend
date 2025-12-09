import React, { useEffect } from "react";
import { getMediaUrl } from "../api/client";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useNotification } from "../contexts/NotificationContext";

export default function NotificationsModal({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { notifications, isLoading, markAllAsRead, loadNotifications } = useNotification();

  useEffect(() => {
    if (isOpen) {
      loadNotifications(); // Обновляем данные чтобы увидеть свежие
      // Помечаем прочитанными с небольшой задержкой, чтобы пользователь увидел бейдж "исчезающим" или просто логически?
      // Лучше сразу при открытии
      markAllAsRead();
    }
  }, [isOpen]);

  const loading = isLoading && notifications.length === 0; // Показываем лоадер только если нет данных

  // Иконки по типу уведомления
  const getTypeIcon = (type) => {
    switch (type) {
      case 'promo':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
        );
      case 'order':
      case 'order_status':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        );
      case 'order_approved':
      case 'cancel_approved':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'order_rejected':
      case 'cancel_rejected':
      case 'order_cancelled':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'news':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'promo': return 'text-orange-500 bg-orange-100 dark:bg-orange-500/20';
      case 'order':
      case 'order_status':
        return 'text-blue-500 bg-blue-100 dark:bg-blue-500/20';
      case 'order_approved':
      case 'cancel_approved':
        return 'text-green-500 bg-green-100 dark:bg-green-500/20';
      case 'order_rejected':
      case 'cancel_rejected':
      case 'order_cancelled':
        return 'text-red-500 bg-red-100 dark:bg-red-500/20';
      case 'news': return 'text-purple-500 bg-purple-100 dark:bg-purple-500/20';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-500/20';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return t('notifications.today');
    if (days === 1) return t('notifications.yesterday');
    if (days < 7) return `${days} ${t('notifications.daysAgo')}`;

    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`relative w-full max-w-md rounded-t-3xl shadow-2xl transform transition-all duration-300 max-h-[85vh] flex flex-col ${theme === 'light'
        ? 'bg-white'
        : 'bg-gray-900'
        }`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${theme === 'light' ? 'border-gray-200' : 'border-gray-800'
          }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${theme === 'light'
              ? 'bg-red-100'
              : 'bg-red-500/20'
              }`}>
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <h2 className={`text-lg font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'
                }`}>
                {t('notifications.title')}
              </h2>
              {notifications.length > 0 && (
                <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                  {notifications.length} {notifications.length === 1 ? t('notifications.count') : t('notifications.countPlural')}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${theme === 'light'
              ? 'hover:bg-gray-100 text-gray-500'
              : 'hover:bg-gray-800 text-gray-400'
              }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500/30 border-t-red-500"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
              </div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${theme === 'light' ? 'bg-gray-100' : 'bg-gray-800'
                }`}>
                <svg className={`w-8 h-8 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h3 className={`font-bold mb-1 ${theme === 'light' ? 'text-gray-800' : 'text-white'
                }`}>
                {t('notifications.empty')}
              </h3>
              <p className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                {t('notifications.emptyDescription')}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-2xl transition-all duration-200 ${theme === 'light'
                    ? 'bg-gray-50 hover:bg-gray-100'
                    : 'bg-gray-800/50 hover:bg-gray-800'
                    }`}
                >
                  <div className="flex gap-3">
                    <div className={`p-2 rounded-xl flex-shrink-0 ${getTypeColor(notification.notification_type)
                      }`}>
                      {getTypeIcon(notification.notification_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className={`font-semibold text-sm ${theme === 'light' ? 'text-gray-900' : 'text-white'
                          }`}>
                          {notification.title}
                        </h4>
                        <span className={`text-xs flex-shrink-0 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                          {formatDate(notification.created_at)}
                        </span>
                      </div>
                      <p className={`text-sm mt-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                        {notification.message}
                      </p>
                      {notification.image && (
                        <img
                          src={getMediaUrl(notification.image)}
                          alt={notification.title}
                          className="mt-3 rounded-xl w-full object-cover max-h-40"
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom safe area */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>
    </div>
  );
}
