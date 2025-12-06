import { useState, useEffect, useRef } from 'react';
import { useCart, useFavorites } from './useApi';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Хук для глобального polling корзины и избранного с уведомлениями
 * Использует React Query вместо setInterval
 * @param {string} initData - Telegram initData для аутентификации
 * @param {number} interval - Интервал polling в мс (по умолчанию 5000)
 */
export function useAppPolling(initData, interval = 5000) {
  const [notification, setNotification] = useState(null);
  const prevOrdersRef = useRef({});
  const queryClient = useQueryClient();

  // ✅ Используем React Query хуки с polling и передаем initData
  const { data: cartData } = useCart(!!initData, interval, initData);
  const { data: favoritesData } = useFavorites(!!initData, interval * 2, initData); // Избранное опрашиваем реже

  // Обработка уведомлений при изменении заказов
  useEffect(() => {
    if (!cartData) return;

    const orders = cartData?.active_orders || [];
    const prevOrders = prevOrdersRef.current;
    const newOrdersMap = {};

    orders.forEach(order => {
      newOrdersMap[order.id] = order;
      const prevOrder = prevOrders[order.id];

      if (!prevOrder) {
        // Новый заказ - сохраняем, но не уведомляем
        return;
      }

      // 1. Проверка изменения статуса заказа
      if (prevOrder.status !== order.status) {
        // Если заказ был отменен
        if (order.status === 'canceled') {
          setNotification({
            type: 'error',
            message: `Заказ #${order.id} был отменен`
          });
        }
        // Если заказ перешел в доставку
        else if (order.status === 'delivering' && prevOrder.status !== 'delivering') {
          setNotification({
            type: 'success',
            message: `Заказ #${order.id} передан курьеру 🛵`
          });
        }
        // Если заказ готов (для самовывоза)
        else if (order.status === 'ready' && prevOrder.status !== 'ready') {
          setNotification({
            type: 'success',
            message: `Заказ #${order.id} готов к выдаче ✅`
          });
        }
      }

      // 2. Проверка запроса на отмену
      const prevReq = prevOrder.cancellation_request;
      const newReq = order.cancellation_request;

      if (newReq && prevReq) {
        if (prevReq.status === 'pending' && newReq.status === 'approved') {
          setNotification({
            type: 'success',
            message: `Запрос на отмену заказа #${order.id} одобрен ✅`
          });
        } else if (prevReq.status === 'pending' && newReq.status === 'rejected') {
          setNotification({
            type: 'error',
            message: `Запрос на отмену заказа #${order.id} отклонен ❌`
          });
        }
      }
    });

    prevOrdersRef.current = newOrdersMap;
  }, [cartData]);

  // Подсчет корзины
  const cartCount = (() => {
    if (!cartData) return 0;
    let count = 0;
    if (cartData?.cart?.items?.length) count += cartData.cart.items.length;
    else if (cartData?.items?.length) count += cartData.items.length;
    const orders = cartData?.active_orders || [];
    if (orders.length) count += orders.length;
    return count;
  })();

  const favoritesCount = favoritesData?.favorites?.length || 0;

  const clearNotification = () => setNotification(null);

  // Функция для ручного обновления (инвалидирует кэш React Query)
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['cart'] });
    queryClient.invalidateQueries({ queryKey: ['favorites'] });
  };

  return {
    cartCount,
    favoritesCount,
    notification,
    clearNotification,
    refresh
  };
}
