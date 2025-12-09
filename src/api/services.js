import { apiFetch } from './client';

/**
 * API сервисы для работы с промокодами
 */
export const promoCodeService = {
    /**
     * Валидация промокода
     * @param {string} code - Код промокода
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Результат валидации с информацией о скидке
     */
    validate: async (code, initData) => {
        return apiFetch('/api/orders/validate-promo/', {
            method: 'POST',
            body: { code },
            initData
        });
    },

    /**
     * Применение промокода к корзине
     * @param {string} code - Код промокода
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Обновленная корзина с примененной скидкой
     */
    apply: async (code, initData) => {
        return apiFetch('/api/orders/apply-promo/', {
            method: 'POST',
            body: { code },
            initData
        });
    }
};

/**
 * API сервисы для работы с адресами пользователя
 */
export const addressService = {
    /**
     * Получить список всех адресов пользователя
     * @param {string} initData - Telegram initData
     * @returns {Promise<Array>} - Список адресов
     */
    list: async (initData) => {
        return apiFetch('/api/addresses/', { initData });
    },

    /**
     * Создать новый адрес
     * @param {Object} addressData - Данные адреса
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Созданный адрес
     */
    create: async (addressData, initData) => {
        return apiFetch('/api/addresses/', {
            method: 'POST',
            body: addressData,
            initData
        });
    },

    /**
     * Обновить существующий адрес
     * @param {number} id - ID адреса
     * @param {Object} addressData - Обновленные данные
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Обновленный адрес
     */
    update: async (id, addressData, initData) => {
        return apiFetch(`/api/addresses/${id}/`, {
            method: 'PATCH',
            body: addressData,
            initData
        });
    },

    /**
     * Удалить адрес
     * @param {number} id - ID адреса
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Пустой ответ
     */
    delete: async (id, initData) => {
        return apiFetch(`/api/addresses/${id}/`, {
            method: 'DELETE',
            initData
        });
    },

    /**
     * Установить адрес как адрес по умолчанию
     * @param {number} id - ID адреса
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Обновленный адрес
     */
    setDefault: async (id, initData) => {
        return apiFetch(`/api/addresses/${id}/set-default/`, {
            method: 'POST',
            initData
        });
    }
};

/**
 * API сервисы для работы с отменой товаров
 */
export const cancellationService = {
    /**
     * Создать запрос на отмену товара
     * @param {number} orderItemId - ID товара в заказе
     * @param {string} reason - Причина отмены
     * @param {string} initData - Telegram initData
     * @returns {Promise} - Обновленные данные заказа
     */
    requestCancel: async (orderItemId, reason, initData) => {
        return apiFetch('/api/orders/request-cancel-item/', {
            method: 'POST',
            body: {
                order_item_id: orderItemId,
                reason: reason || ''
            },
            initData
        });
    }
};

/**
 * API сервисы для работы с доставкой
 */
export const deliveryService = {
    /**
     * Рассчитать стоимость доставки по координатам
     * @param {number} latitude 
     * @param {number} longitude 
     * @returns {Promise} - { price, distance_km, formatted_price }
     */
    calculatePrice: async (latitude, longitude) => {
        return apiFetch('/api/orders/calculate-delivery/', {
            method: 'POST',
            body: { latitude, longitude }
        });
    }
};
