# План действий при переходе на платеж - Фронтенд

## Текущее состояние
- ✅ Платежная кнопка добавлена в CheckoutModal
- ✅ При выборе "Онлайн оплата" отправляется заказ
- ✅ Backend возвращает payment_url и открывается в новой вкладке
- ✅ Запущен polling для проверки статуса платежа каждые 2 секунды
- ⚠️ НО: После успешного платежа нет видимой реакции пользователю

## Что происходит в процессе:

### Этап 1: Пользователь нажимает на "Онлайн оплата"
1. Выбирает тип доставки (самовывоз/доставка) и адрес
2. Выбирает "Онлайн оплата (Click)" кнопку
3. Нажимает "Оформить"

### Этап 2: Отправка заказа
1. POST `/api/orders/checkout/` - создание заказа
2. Получаем `order_id` из `response.active_orders[0].id`
3. POST `/api/orders/initiate-payment/` - инициируем платеж
4. Получаем `payment_url`

### Этап 3: Платеж (открывается в новой вкладке)
1. `window.open(payment_url, "_blank")` - открыли платежную страницу
2. Модал закрывается (onClose())
3. В фоне запущен polling

### Этап 4: Ожидание результата (ТРЕБУЕТСЯ УЛУЧШЕНИЕ)
1. Polling проверяет статус каждые 2 секунды
2. При `payment_status === "paid"` - просто логирует ✅
3. **ПРОБЛЕМА: Пользователь не видит никакой реакции!**

---

## Что нужно добавить:

### 1️⃣ Показать уведомление об успешном платеже
**Где:** Когда polling получит `payment_status === "paid"`
```javascript
// Показать toast/notification
showSuccessNotification("Платеж успешно обработан!");
```

### 2️⃣ Обновить список заказов в главном приложении
**Где:** После успешного платежа
```javascript
// Вызвать callback для обновления заказов
if (onCartUpdated) onCartUpdated();
// или создать специальный callback: onPaymentSuccess()
```

### 3️⃣ Перенаправить на страницу заказов
**Опция A:** Автоматический редирект на /orders
```javascript
setTimeout(() => {
  navigate('/orders');
}, 2000);
```

**Опция B:** Показать модал с кнопкой "Перейти к заказам"
```jsx
<div className="modal">
  <h2>✓ Платеж успешен!</h2>
  <p>Ваш заказ #{orderId} создан</p>
  <button onClick={() => navigate('/orders')}>Перейти к заказам</button>
</div>
```

### 4️⃣ Обработать ошибки платежа
**Когда:** 
- Платеж отклонен
- Timeout при ожидании статуса (30 попыток × 2 сек = 1 минута)
- Сеть недоступна во время polling

```javascript
if (status?.payment_status === "failed" || status?.payment_status === "canceled") {
  showErrorNotification("Платеж не прошел. Попробуйте еще раз");
  // Можно переоформить заказ или вернуться в корзину
}

if (attempts >= maxAttempts && status?.payment_status !== "paid") {
  showWarningNotification("Ожидание статуса платежа истекло. Проверьте статус в заказах");
}
```

### 5️⃣ Улучшить UX с индикатором загрузки
**Показать:** Пока модал открыт во время polling
```jsx
{paymentLoading && (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    <div className="bg-white p-8 rounded-xl text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"/>
      <p>Обрабатываем ваш платеж...</p>
      <p className="text-sm text-gray-500 mt-2">Не закрывайте эту вкладку</p>
    </div>
  </div>
)}
```

---

## Рекомендуемая последовательность реализации:

### Шаг 1: Добавить состояния для уведомлений
```javascript
const [paymentSuccess, setPaymentSuccess] = useState(false);
const [paymentError, setPaymentError] = useState(null);
```

### Шаг 2: Улучшить startPaymentStatusPolling()
- Если платеж успешен → setPaymentSuccess(true)
- Если платеж ошибка → setPaymentError(message)
- Если timeout → setPaymentError("Ожидание истекло")

### Шаг 3: Добавить модал с результатом платежа
```jsx
{paymentSuccess && (
  <PaymentSuccessModal 
    orderId={orderId}
    onClose={() => {
      setPaymentSuccess(false);
      navigate('/orders');
    }}
  />
)}
```

### Шаг 4: Обновить главное приложение
- Добавить слушателя для события успешного платежа
- Обновить список заказов после платежа
- Показать уведомление в главной ленте

---

## Текущий код для обновления:

**В `startPaymentStatusPolling()` добавить:**

```javascript
function startPaymentStatusPolling(orderId) {
  const maxAttempts = 30;
  let attempts = 0;

  const pollInterval = setInterval(async () => {
    attempts++;

    try {
      const status = await apiFetch(`/api/orders/payment-status/${orderId}/`, {
        initData,
      });

      // ✅ УСПЕХ
      if (status?.payment_status === "paid") {
        clearInterval(pollInterval);
        console.log("Payment successful!");
        setPaymentSuccess(true);  // ← Добавить это
        
        // Обновить заказы в главном приложении
        if (onCartUpdated) onCartUpdated();
        
        return;
      }

      // ❌ ОШИБКА
      if (status?.payment_status === "failed" || status?.payment_status === "canceled") {
        clearInterval(pollInterval);
        console.log("Payment failed!");
        setPaymentError("Платеж не прошел");  // ← Добавить это
        return;
      }

    } catch (error) {
      console.error("Error checking payment status:", error);
    }

    // ⏱️ TIMEOUT
    if (attempts >= maxAttempts) {
      clearInterval(pollInterval);
      setPaymentError("Ожидание статуса платежа истекло");  // ← Добавить это
    }
  }, 2000);
}
```

---

## Интеграция с Toast система (если используется):

Если у вас есть toast/notification система:
```javascript
// При успехе
showToast({
  type: 'success',
  title: '✓ Платеж успешен!',
  message: `Заказ #${orderId} создан`,
  duration: 5000,
});

// При ошибке
showToast({
  type: 'error',
  title: 'Ошибка платежа',
  message: 'Платеж не прошел. Попробуйте еще раз',
  duration: 5000,
});
```

---

## Что добавить в главное приложение (App.jsx):

1. Слушатель события платежа
2. Обновление списка заказов
3. Показ уведомления пользователю

```javascript
// Когда пользователь вернулся после платежа
useEffect(() => {
  // Проверить, есть ли новые заказы
  fetchActiveOrders();
  
  // Показать уведомление
  showNotification("Ваш заказ принят!");
}, []);
```

