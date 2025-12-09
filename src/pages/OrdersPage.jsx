import React, { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../api/client";
import { useOrderPolling } from "../hooks/useOrderPolling";
import CartDetails from "../components/CartDetails";
import AddressMapModal from "../components/AddressMapModal";
import PickupPointModal from "../components/PickupPointModal";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function OrdersPage({ initData, onRefresh }) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [cart, setCart] = useState(null);
  const [loadingCart, setLoadingCart] = useState(false);

  const [deliveryType, setDeliveryType] = useState("pickup");
  const [addressText, setAddressText] = useState("");
  const [coords, setCoords] = useState(null);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [activeOrders, setActiveOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);

  // Real-time polling для первого активного заказа
  const firstActiveOrder = activeOrders && activeOrders.length > 0 ? activeOrders[0] : null;
  const { order: liveOrder, loading: pollingLoading } = useOrderPolling(
    firstActiveOrder?.id,
    initData,
    5000
  );

  // Обновляем activeOrders когда получаем live данные
  useEffect(() => {
    if (liveOrder && activeOrders && activeOrders.length > 0) {
      setActiveOrders(prev =>
        prev.map(order => order.id === liveOrder.id ? liveOrder : order)
      );
      // Если это текущий отображаемый заказ
      if (activeOrder && activeOrder.id === liveOrder.id) {
        setActiveOrder(liveOrder);
      }
    }
  }, [liveOrder, activeOrders, activeOrder]);


  const navigate = useNavigate();

  // Debug
  console.log("OrdersPage mounted with initData:", initData);

  const loadCart = useCallback(async () => {
    if (!initData) {
      console.log("No initData, skipping loadCart");
      return;
    }
    try {
      setLoadingCart(true);
      console.log("Fetching cart with initData:", !!initData);
      const data = await apiFetch("/api/orders/cart/", { initData });
      console.log("API Response full:", JSON.stringify(data, null, 2));

      // Обработка данных - может быть разные форматы ответа
      let cartData = null;
      let activeOrderData = null;
      let allActiveOrders = [];

      if (data && typeof data === 'object' && 'cart' in data) {
        // Новый формат: { cart, active_orders }
        cartData = data.cart;
        allActiveOrders = data.active_orders || [];
        // Бэкенд возвращает массив active_orders, берем первый элемент или null
        activeOrderData = (allActiveOrders && allActiveOrders.length > 0) ? allActiveOrders[0] : null;
      } else {
        // Старый формат или пустой ответ
        cartData = data;
      }

      setCart(cartData || null);
      setActiveOrder(activeOrderData);
      setActiveOrders(allActiveOrders);

      // Восстанавливаем параметры доставки из корзины
      if (cartData?.delivery_type) setDeliveryType(cartData.delivery_type);
      if (cartData?.address_text) setAddressText(cartData.address_text);
      if (cartData?.latitude && cartData?.longitude) {
        setCoords({ lat: cartData.latitude, lng: cartData.longitude });
      }
      setErrorMessage(""); // Clear errors on success
    } catch (e) {
      console.error("loadCart failed:", e.message);
      setErrorMessage(t('errors.loadingError') + `: ${e.message}`);
    } finally {
      setLoadingCart(false);
    }
  }, [initData]);

  useEffect(() => {
    if (initData) {
      loadCart();
    }
  }, [loadCart, initData]);

  async function handleChangeItemQuantity(itemId, action) {
    if (!initData) {
      console.log("No initData for quantity change");
      return;
    }
    try {
      console.log(`Quantity: item=${itemId}, action=${action}`);
      const response = await apiFetch("/api/orders/cart/item/", {
        initData,
        method: "PATCH",
        body: { item_id: itemId, action },
      });

      // Update state directly from response
      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        // Бэкенд возвращает массив active_orders, берем первый элемент или null
        const allActiveOrders = response.active_orders || [];
        setActiveOrder((allActiveOrders && allActiveOrders.length > 0) ? allActiveOrders[0] : null);
        setActiveOrders(allActiveOrders);
      } else if (response?.items !== undefined) {
        // Old format - direct cart response
        setCart(response);
      }
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("Quantity change error:", e.message);
      setErrorMessage(t('errors.error') + `: ${e.message}`);
    }
  }

  async function handleChangeDeliveryType(type) {
    setDeliveryType(type);
    if (!initData) return;
    try {
      console.log("Changing delivery type to:", type);
      const response = await apiFetch("/api/orders/cart/", {
        initData,
        method: "PATCH",
        body: { delivery_type: type },
      });

      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        // Бэкенд возвращает массив active_orders, берем первый элемент или null
        const allActiveOrders = response.active_orders || [];
        setActiveOrder((allActiveOrders && allActiveOrders.length > 0) ? allActiveOrders[0] : null);
        setActiveOrders(allActiveOrders);
      } else if (response?.items !== undefined) {
        setCart(response);
      }
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("Delivery type error:", e.message);
      setErrorMessage(t('errors.error') + `: ${e.message}`);
    }
  }

  async function handleUpdateDelivery(type, newAddressText, newCoords) {
    if (!initData || !newCoords) {
      setErrorMessage(t('checkout.selectAddress'));
      return;
    }

    try {
      console.log("Updating delivery:", type);
      const response = await apiFetch("/api/orders/cart/", {
        initData,
        method: "PATCH",
        body: {
          delivery_type: type,
          address_text: newAddressText,
          latitude: newCoords.lat,
          longitude: newCoords.lng,
        },
      });

      setAddressText(newAddressText);
      setCoords(newCoords);
      setDeliveryType(type);
      setErrorMessage("");

      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        // Бэкенд возвращает массив active_orders, берем первый элемент или null
        const allActiveOrders = response.active_orders || [];
        setActiveOrder((allActiveOrders && allActiveOrders.length > 0) ? allActiveOrders[0] : null);
        setActiveOrders(allActiveOrders);
      } else if (response?.items !== undefined) {
        setCart(response);
      }
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("Update delivery error:", e.message);
      setErrorMessage(t('errors.error') + `: ${e.message}`);
    }
  }

  async function handleConfirmAddress(newCoords) {
    if (!newCoords) {
      setIsAddressModalOpen(false);
      return;
    }
    setIsAddressModalOpen(false);
    await handleUpdateDelivery("delivery", addressText, newCoords);
  }

  async function handleConfirmPickup({ address, coords: pointCoords }) {
    setIsPickupModalOpen(false);
    await handleUpdateDelivery("pickup", address, pointCoords);
  }

  async function handleCheckout() {
    if (!initData || !cart) {
      setErrorMessage(t('errors.noCart'));
      return;
    }

    if (!cart.items || cart.items.length === 0) {
      setErrorMessage(t('cart.emptyCheckout'));
      return;
    }

    if (!addressText || !coords) {
      setErrorMessage(t('checkout.pleaseSelectAddress'));
      return;
    }

    try {
      console.log("Checkout started");
      const response = await apiFetch("/api/orders/checkout/", {
        initData,
        method: "POST",
        body: {
          delivery_type: deliveryType,
          address_text: addressText,
          latitude: coords?.lat,
          longitude: coords?.lng,
        },
      });
      console.log("Checkout response:", response);

      const msg =
        deliveryType === "pickup"
          ? t('orders.successPickup')
          : t('orders.successDelivery');

      setSuccessMessage(msg);
      setErrorMessage("");

      // Обработка разных форматов ответа от API
      console.log('Checkout response structure:', response);
      if (response && typeof response === 'object') {
        if (response.cart !== undefined) {
          // Новый формат {cart, active_orders}
          setCart(response.cart || null);
          // Бэкенд возвращает массив active_orders, берем первый элемент или null
          setActiveOrder((response.active_orders && response.active_orders.length > 0) ? response.active_orders[0] : null);
          console.log('Setting cart:', response.cart);
          console.log('Setting activeOrder from active_orders[0]:', (response.active_orders && response.active_orders.length > 0) ? response.active_orders[0] : null);
        }
      }

      // Очищаем параметры доставки
      setDeliveryType("pickup");
      setAddressText("");
      setCoords(null);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("checkout error:", e.message);
      setErrorMessage(t('errors.checkoutError') + `: ${e.message}`);
    }
  }

  async function handleCancelOrder(order) {
    if (!initData || !order) return;
    try {
      console.log("Cancelling order:", order.id);

      // Если заказ новый и нет запроса - отменяем (создаем запрос)
      // В новом флоу это всегда создание запроса (pending)

      const response = await apiFetch("/api/orders/cancel_order/", {
        initData,
        method: "POST",
        body: {
          order_id: order.id,
          reason: t('orders.canceledByUser') // Можно добавить modal для ввода причины
        },
      });

      // Update state from response
      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        const allActiveOrders = response.active_orders || [];
        setActiveOrder((allActiveOrders && allActiveOrders.length > 0) ? allActiveOrders[0] : null);
        setActiveOrders(allActiveOrders);
      } else if (response?.items !== undefined) {
        setActiveOrder(response);
      }

      // Показываем сообщение от сервера или дефолтное
      setSuccessMessage(response.message || t('orders.cancelRequestSent'));

      if (onRefresh) onRefresh();

    } catch (e) {
      console.error("cancel order error:", e.message);
      setErrorMessage(t('orders.cancelError') + `: ${e.message}`);
    }
  }

  async function handleCancelProduct(orderItemId) {
    if (!initData) return;
    try {
      console.log("Canceling product:", orderItemId);
      const response = await apiFetch("/api/orders/request-cancel-item/", {
        initData,
        method: "POST",
        body: {
          order_item_id: orderItemId,
          reason: t('orders.canceledByUser')
        },
      });

      // Update state from response
      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        // Бэкенд возвращает массив active_orders, берем первый элемент или null
        const allActiveOrders = response.active_orders || [];
        setActiveOrder((allActiveOrders && allActiveOrders.length > 0) ? allActiveOrders[0] : null);
        setActiveOrders(allActiveOrders);
      } else if (response?.items !== undefined) {
        setActiveOrder(response);
      }
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("cancel item error:", e.message);
      setErrorMessage(t('errors.cancelItemError') + `: ${e.message}`);
    }
  }

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-300 ${theme === 'light'
      ? 'bg-gradient-to-br from-gray-50 to-gray-100'
      : 'bg-gradient-to-br from-gray-900 to-black'
      }`}>
      <div className="mx-auto max-w-md md:max-w-2xl lg:max-w-4xl w-full">
        {/* Заголовок */}
        <div className={`sticky top-0 z-20 px-4 py-4 transition-colors duration-300 ${theme === 'light'
          ? 'bg-white/80 backdrop-blur-lg border-b border-gray-200'
          : 'bg-gray-900/80 backdrop-blur-lg border-b border-gray-800'
          }`}>
          <div className="flex items-center justify-center gap-3">
            <div className={`p-2.5 rounded-xl ${theme === 'light'
              ? 'bg-gradient-to-br from-red-100 to-red-50'
              : 'bg-gradient-to-br from-red-500/20 to-red-600/10'
              }`}>
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h1 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'
              }`}>{t('checkout.title')}</h1>
          </div>
        </div>

        {/* Сообщения */}
        {successMessage && (
          <div className="px-4 pt-4">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${theme === 'light'
              ? 'bg-green-50 border border-green-200'
              : 'bg-green-900/30 border border-green-800'
              }`}>
              <div className={`p-2 rounded-xl flex-shrink-0 ${theme === 'light' ? 'bg-green-100' : 'bg-green-500/20'
                }`}>
                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className={`text-sm ${theme === 'light' ? 'text-green-700' : 'text-green-200'
                }`}>{successMessage}</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="px-4 pt-4">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${theme === 'light'
              ? 'bg-red-50 border border-red-200'
              : 'bg-red-900/30 border border-red-800'
              }`}>
              <div className={`p-2 rounded-xl flex-shrink-0 ${theme === 'light' ? 'bg-red-100' : 'bg-red-500/20'
                }`}>
                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className={`text-sm ${theme === 'light' ? 'text-red-700' : 'text-red-200'
                }`}>{errorMessage}</p>
            </div>
          </div>
        )}

        <CartDetails
          cart={cart}
          loadingCart={loadingCart}
          deliveryType={deliveryType}
          addressText={addressText}
          activeOrders={activeOrders}
          onOpenAddressModal={() => setIsAddressModalOpen(true)}
          onOpenPickupModal={() => setIsPickupModalOpen(true)}
          onChangeItemQuantity={handleChangeItemQuantity}
          onChangeDeliveryType={handleChangeDeliveryType}
          onCancelProduct={handleCancelProduct}
          onCancelOrder={handleCancelOrder}
          onCheckout={handleCheckout}
          initData={initData}
        />

        <AddressMapModal
          isOpen={isAddressModalOpen}
          initialCoords={coords}
          addressText={addressText}
          onAddressTextChange={setAddressText}
          onConfirm={handleConfirmAddress}
          onClose={() => setIsAddressModalOpen(false)}
        />

        {/* <PickupPointModal
          isOpen={isPickupModalOpen}
          onClose={() => setIsPickupModalOpen(false)}
          onConfirm={handleConfirmPickup}
        /> */}
      </div>
    </div>
  );
}