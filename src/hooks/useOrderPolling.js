import { useOrderStatus } from './useApi';

/**
 * Hook для автоматического обновления статуса заказа через React Query polling
 * @param {number} orderId - ID заказа для отслеживания
 * @param {string} initData - Telegram initData для аутентификации (не используется напрямую, но оставлен для совместимости)
 * @param {number} interval - Интервал опроса в миллисекундах (по умолчанию 5000)
 * @returns {Object} - { order, loading, error, refresh }
 */
export function useOrderPolling(orderId, initData, interval = 5000) {
  // ✅ Используем React Query вместо setInterval
  const { data: order, isLoading: loading, error, refetch } = useOrderStatus(
    orderId,
    !!orderId && !!initData, // Включить только если есть orderId и initData
    interval,
    initData // Передаем initData
  );

  // Функция для ручного обновления
  const refresh = () => {
    refetch();
  };

  return {
    order,
    loading,
    error: error ? (error.message || 'Ошибка загрузки заказа') : null,
    refresh
  };
}

/**
 * Hook для отслеживания нескольких заказов одновременно
 * @param {Array<number>} orderIds - Массив ID заказов
 * @param {string} initData - Telegram initData
 * @param {number} interval - Интервал опроса
 * @returns {Object} - { orders, loading, error, refresh }
 */
export function useMultipleOrdersPolling(orderIds, initData, interval = 5000) {
  // Для нескольких заказов используем отдельные хуки
  // Это можно оптимизировать позже, если нужно
  const results = orderIds.map(orderId => 
    useOrderStatus(orderId, !!orderId && !!initData, interval, initData)
  );

  const orders = {};
  let loading = false;
  let error = null;

  results.forEach((result, index) => {
    if (result.data) {
      orders[orderIds[index]] = result.data;
    }
    if (result.isLoading) loading = true;
    if (result.error) error = result.error;
  });

  const refresh = () => {
    results.forEach(result => result.refetch());
  };

  return { orders, loading, error, refresh };
}
