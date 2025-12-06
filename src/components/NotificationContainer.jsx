import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

export default function NotificationContainer({ notifications, onRemove }) {
  const { theme } = useTheme();

  return (
    <div className="top-4 right-4 z-[200] fixed flex flex-col gap-2 max-w-md">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`
            rounded-xl px-4 py-3 shadow-lg animate-in slide-in-from-right-full
            flex items-center justify-between gap-3
            ${notification.type === 'success' 
              ? theme === 'light'
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-green-900/30 border border-green-700 text-green-200'
              : notification.type === 'error'
              ? theme === 'light'
                ? 'bg-red-50 border border-red-200 text-red-800'
                : 'bg-red-900/30 border border-red-700 text-red-200'
              : theme === 'light'
              ? 'bg-blue-50 border border-blue-200 text-blue-800'
              : 'bg-blue-900/30 border border-blue-700 text-blue-200'
            }
          `}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' && (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {notification.type === 'error' && (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            {notification.type === 'info' && (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
          <button
            onClick={() => onRemove(notification.id)}
            className="opacity-60 hover:opacity-100 transition-opacity"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
