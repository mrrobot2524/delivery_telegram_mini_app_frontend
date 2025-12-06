"""
API helper functions for frontend
"""

/**
 * Format price with currency
 */
export function formatPrice(price) {
        if (!price && price !== 0) return '0 сум';
        return `${Number(price).toLocaleString('ru-RU')} сум`;
    }

/**
 * Format date/time
 */
export function formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Get order status label in Russian
 */
export function getOrderStatusLabel(status) {
    const labels = {
        'cart': 'Корзина',
        'new': 'Новый',
        'preparing': 'Готовится',
        'delivering': 'Доставляется',
        'done': 'Завершён',
        'canceled': 'Отменён',
        'cancelled': 'Отменён'
    };
    return labels[status] || status;
}

/**
 * Get order status color
 */
export function getOrderStatusColor(status) {
    const colors = {
        'cart': 'gray',
        'new': 'blue',
        'preparing': 'orange',
        'delivering': 'purple',
        'done': 'green',
        'canceled': 'red',
        'cancelled': 'red'
    };
    return colors[status] || 'gray';
}

/**
 * Get cancellation status label
 */
export function getCancellationStatusLabel(status) {
    const labels = {
        'pending': 'Ожидает подтверждения',
        'approved': 'Одобрено',
        'rejected': 'Отклонено'
    };
    return labels[status] || status;
}

/**
 * Check if order can be cancelled
 */
export function canCancelOrder(orderStatus) {
    return ['new', 'preparing'].includes(orderStatus);
}

/**
 * Check if item can be cancelled
 */
export function canCancelItem(item, orderStatus) {
    return (
        canCancelOrder(orderStatus) &&
        !item.is_canceled &&
        !item.cancellation_request
    );
}

/**
 * Calculate discount percentage
 */
export function calculateDiscountPercentage(total, discount) {
    if (!total || !discount) return 0;
    return Math.round((discount / total) * 100);
}

/**
 * Validate promo code format
 */
export function validatePromoCodeFormat(code) {
    if (!code) return false;
    // Только буквы и цифры, 3-20 символов
    return /^[A-Z0-9]{3,20}$/.test(code.toUpperCase());
}

/**
 * Debounce function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Show Telegram notification
 */
export function showTelegramNotification(message, type = 'info') {
    if (window.Telegram?.WebApp) {
        if (type === 'error') {
            window.Telegram.WebApp.showAlert(message);
        } else {
            window.Telegram.WebApp.showPopup({
                message: message,
                buttons: [{ type: 'ok' }]
            });
        }
    } else {
        // Fallback для тестирования вне Telegram
        console.log(`[${type}] ${message}`);
    }
}

/**
 * Haptic feedback
 */
export function triggerHaptic(type = 'light') {
    if (window.Telegram?.WebApp?.HapticFeedback) {
        const haptic = window.Telegram.WebApp.HapticFeedback;

        switch (type) {
            case 'light':
                haptic.impactOccurred('light');
                break;
            case 'medium':
                haptic.impactOccurred('medium');
                break;
            case 'heavy':
                haptic.impactOccurred('heavy');
                break;
            case 'success':
                haptic.notificationOccurred('success');
                break;
            case 'error':
                haptic.notificationOccurred('error');
                break;
            case 'warning':
                haptic.notificationOccurred('warning');
                break;
            default:
                haptic.impactOccurred('light');
        }
    }
}
