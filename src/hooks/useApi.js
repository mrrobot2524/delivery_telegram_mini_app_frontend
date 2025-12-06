import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

/**
 * Основной хук для GET запросов
 * Автоматически кэширует, дедублицирует, переподписывается
 * @param {Array} queryKey - Ключ кэша
 * @param {string} url - URL для запроса
 * @param {Object} options - Опции React Query
 * @param {string} options.initData - Telegram initData (опционально, если не передан, берется из window.Telegram)
 */
export function useApiQuery(queryKey, url, options = {}) {
  const { initData, ...queryOptions } = options;
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Передаем initData в apiFetch только если он явно передан
      // Если не передан, apiFetch сам возьмет из window.Telegram?.WebApp?.initData
      const fetchOptions = initData ? { initData } : {};
      const response = await apiFetch(url, fetchOptions);
      return response;
    },
    staleTime: 30 * 1000, // 30 секунд - данные считаются свежими
    gcTime: 5 * 60 * 1000, // 5 минут - кэш в памяти
    retry: 1, // Повторить 1 раз при ошибке
    ...queryOptions,
  });
}

/**
 * Хук для POST/PATCH/PUT запросов
 */
export function useApiMutation(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ url, method = 'POST', data }) => {
      const response = await apiFetch(url, {
        method,
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response;
    },
    // Инвалидируем кэш после мутации (чтобы перезагрузить данные)
    onSuccess: (data, variables) => {
      // По умолчанию инвалидируем все кэши
      // Можно переопределить в конкретном компоненте
      if (options.onSuccess) {
        options.onSuccess(data, variables);
      }
    },
    ...options,
  });
}

/**
 * Хук для отслеживания корзины + активных заказов (с polling)
 * @param {boolean} enabled - Включить ли polling (по умолчанию true)
 * @param {number} interval - Интервал polling в мс (по умолчанию 5000)
 * @param {string} initData - Telegram initData (опционально)
 */
export function useCart(enabled = true, interval = 5000, initData = null) {
  return useApiQuery(
    ['cart'],
    '/api/orders/cart/',
    {
      enabled,
      initData: initData || undefined, // Передаем initData если он есть
      staleTime: 20 * 1000, // 20 сек для корзины (часто меняется)
      refetchInterval: enabled ? interval : false, // Polling через React Query
      refetchIntervalInBackground: false, // Не опрашивать когда вкладка неактивна
    }
  );
}

/**
 * Хук для отслеживания статуса платежа (с polling)
 * @param {number|null} orderId - ID заказа
 * @param {boolean} enabled - Включить ли polling (по умолчанию true)
 * @param {string} initData - Telegram initData (опционально)
 */
export function usePaymentStatus(orderId, enabled = true, initData = null) {
  return useApiQuery(
    ['paymentStatus', orderId],
    `/api/orders/payment-status/${orderId}/`,
    {
      enabled: !!orderId && enabled, // Polling только если orderId есть и enabled=true
      initData: initData || undefined,
      refetchInterval: (query) => {
        // Останавливаем polling если платеж завершен
        const data = query.state.data;
        if (data?.payment_status === 'paid' || 
            data?.payment_status === 'failed' || 
            data?.payment_status === 'canceled') {
          return false; // Остановить polling
        }
        return 2000; // Polling каждые 2 сек
      },
      staleTime: 0, // Всегда считать устаревшим для частого обновления
      retry: 1,
    }
  );
}

/**
 * Хук для избранного (с polling)
 * @param {boolean} enabled - Включить ли polling (по умолчанию true)
 * @param {number} interval - Интервал polling в мс (по умолчанию 10000)
 * @param {string} initData - Telegram initData (опционально)
 */
export function useFavorites(enabled = true, interval = 10000, initData = null) {
  return useApiQuery(
    ['favorites'],
    '/api/favorites/',
    {
      enabled,
      initData: initData || undefined, // Передаем initData если он есть
      staleTime: 60 * 1000, // 60 сек для избранного (редко меняется)
      refetchInterval: enabled ? interval : false, // Polling через React Query
      refetchIntervalInBackground: false, // Не опрашивать когда вкладка неактивна
    }
  );
}

/**
 * Хук для меню и категорий
 * @param {string} initData - Telegram initData (опционально)
 */
export function useMenuCategories(initData = null) {
  return useApiQuery(
    ['menuCategories'],
    '/api/menu/categories/',
    {
      initData: initData || undefined,
      staleTime: 5 * 60 * 1000, // 5 минут (не меняется часто)
    }
  );
}

/**
 * Хук для продуктов категории
 * @param {number} categoryId - ID категории
 * @param {string} initData - Telegram initData (опционально)
 */
export function useMenuProducts(categoryId, initData = null) {
  return useApiQuery(
    ['menuProducts', categoryId],
    `/api/menu/products/?category_id=${categoryId}`,
    {
      enabled: !!categoryId,
      initData: initData || undefined,
      staleTime: 5 * 60 * 1000, // 5 минут
    }
  );
}

/**
 * Хук для обновления корзины (delivery info)
 * @param {string} initData - Telegram initData (опционально, берется из window.Telegram если не передан)
 */
export function useUpdateCart(initData = null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (cartData) => {
      return await apiFetch('/api/orders/cart/', {
        method: 'PATCH',
        body: cartData, // Передаём объект, сериализация будет в apiFetch
        headers: {
          'Content-Type': 'application/json',
        },
        initData: initData || undefined,
      });
    },
    onSuccess: (data) => {
      // Обновляем кэш корзины с новыми данными
      queryClient.setQueryData(['cart'], data);
    },
  });
}

/**
 * Хук для добавления товара в корзину
 * @param {string} initData - Telegram initData (опционально, берется из window.Telegram если не передан)
 */
export function useAddToCart(initData = null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, quantity = 1 }) => {
      return await apiFetch('/api/orders/cart/', {
        method: 'POST',
        body: { product_id: productId, quantity }, // Передаём объект, сериализация будет в apiFetch
        headers: {
          'Content-Type': 'application/json',
        },
        initData: initData || undefined,
      });
    },
    onSuccess: (data) => {
      // Обновляем кэш корзины
      queryClient.setQueryData(['cart'], data);
    },
  });
}

/**
 * Хук для оформления заказа (checkout)
 * @param {string} initData - Telegram initData (опционально, берется из window.Telegram если не передан)
 */
export function useCheckout(initData = null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (checkoutData) => {
      return await apiFetch('/api/orders/checkout/', {
        method: 'POST',
        body: checkoutData, // Передаём объект, сериализация будет в apiFetch
        headers: {
          'Content-Type': 'application/json',
        },
        initData: initData || undefined,
      });
    },
    onSuccess: (data) => {
      // Инвалидируем корзину - она перезагрузится
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

/**
 * Хук для инициирования платежа
 * @param {string} initData - Telegram initData (опционально, берется из window.Telegram если не передан)
 */
export function useInitiatePayment(initData = null) {
  return useMutation({
    mutationFn: async (orderId) => {
      return await apiFetch('/api/orders/initiate-payment/', {
        method: 'POST',
        body: { order_id: orderId }, // Передаём объект, сериализация будет в apiFetch
        headers: {
          'Content-Type': 'application/json',
        },
        initData: initData || undefined,
      });
    },
  });
}

/**
 * Хук для изменения количества товара в корзине
 * @param {string} initData - Telegram initData (опционально, берется из window.Telegram если не передан)
 */
export function useUpdateCartItem(initData = null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ itemId, action }) => {
      return await apiFetch('/api/orders/cart/item/', {
        method: 'PATCH',
        body: JSON.stringify({ item_id: itemId, action }),
        headers: {
          'Content-Type': 'application/json',
        },
        initData: initData || undefined,
      });
    },
    onSuccess: () => {
      // Инвалидируем корзину после изменения
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

/**
 * Хук для переключения избранного
 * @param {string} initData - Telegram initData (опционально, берется из window.Telegram если не передан)
 */
export function useToggleFavorite(initData = null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId) => {
      return await apiFetch('/api/favorites/toggle/', {
        method: 'POST',
        body: { product_id: productId }, // Передаём объект, сериализация будет в apiFetch
        headers: {
          'Content-Type': 'application/json',
        },
        initData: initData || undefined,
      });
    },
    onSuccess: () => {
      // Инвалидируем избранное после изменения
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}

/**
 * Хук для отслеживания статуса заказа (с polling)
 * @param {number|null} orderId - ID заказа
 * @param {boolean} enabled - Включить ли polling (по умолчанию true)
 * @param {number} interval - Интервал polling в мс (по умолчанию 5000)
 * @param {string} initData - Telegram initData (опционально)
 */
export function useOrderStatus(orderId, enabled = true, interval = 5000, initData = null) {
  return useApiQuery(
    ['orderStatus', orderId],
    `/api/orders/poll/${orderId}/`,
    {
      enabled: !!orderId && enabled,
      initData: initData || undefined,
      refetchInterval: (query) => {
        if (!enabled || !orderId) return false;
        // Останавливаем polling если заказ завершен
        const data = query.state.data;
        if (data?.status === 'done' || 
            data?.status === 'canceled') {
          return false; // Остановить polling
        }
        return interval; // Polling каждые N мс
      },
      staleTime: 0, // Всегда считать устаревшим для частого обновления
      retry: 1,
    }
  );
}
