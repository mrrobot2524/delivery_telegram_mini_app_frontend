import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, fetchUserNotifications } from '../api/client';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [lastSeenGlobalTime, setLastSeenGlobalTime] = useState(() => {
        return localStorage.getItem('lastSeenGlobalTime') || null;
    });

    const loadNotifications = useCallback(async () => {
        // Не ставим setIsLoading(true) при фоновом обновлении, чтобы не мигало
        // Но при первом запуске можно

        try {
            const telegramId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;

            const promises = [
                apiFetch("/api/content/notifications/"),
            ];

            if (telegramId) {
                promises.push(fetchUserNotifications(telegramId));
            }

            const [globalNotifs, userNotifs] = await Promise.all(promises.map(p => p.catch(() => [])));

            const allNotifs = [
                ...(globalNotifs || []),
                ...(userNotifs || [])
            ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

            setNotifications(allNotifs);

            // Считаем непрочитанные
            let count = 0;

            // 1. Личные (используем is_read)
            if (userNotifs && Array.isArray(userNotifs)) {
                count += userNotifs.filter(n => !n.is_read).length;
            }

            // 2. Глобальные (используем lastSeenGlobalTime)
            if (globalNotifs && Array.isArray(globalNotifs)) {
                if (!lastSeenGlobalTime) {
                    // Если никогда не открывали, считаем все новыми
                    count += globalNotifs.length;
                } else {
                    count += globalNotifs.filter(n => new Date(n.created_at) > new Date(lastSeenGlobalTime)).length;
                }
            }

            setUnreadCount(count);

        } catch (error) {
            console.error("Failed to load notifications count", error);
        }
    }, [lastSeenGlobalTime]);

    // Загружаем при старте (с индикатором загрузки)
    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            await loadNotifications();
            setIsLoading(false);
        };
        init();

        // Polling каждые 5 секунд для ощущения реального времени
        const interval = setInterval(loadNotifications, 5000);
        return () => clearInterval(interval);
    }, [loadNotifications]);

    const markAllAsRead = async () => {
        // 1. Обновляем локальное время для глобальных уведомлений
        const now = new Date().toISOString();
        setLastSeenGlobalTime(now);
        localStorage.setItem('lastSeenGlobalTime', now);

        // 2. Сбрасываем счетчик визуально
        setUnreadCount(0);

        // 3. Обновляем состояние в памяти, чтобы интерфейс перерисовался (если нужно отобразить статус "прочитано")
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));

        // 4. Отправляем запрос на сервер для личных уведомлений
        try {
            const telegramId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
            if (telegramId) {
                await apiFetch('/api/content/user-notifications/read/', {
                    method: 'POST',
                    body: { telegram_id: telegramId }
                });
            }
        } catch (e) {
            console.error("Failed to mark notifications as read on server", e);
        }
    };

    return (
        <NotificationContext.Provider value={{
            unreadCount,
            notifications,
            isLoading,
            loadNotifications,
            markAllAsRead
        }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotification() {
    return useContext(NotificationContext);
}
