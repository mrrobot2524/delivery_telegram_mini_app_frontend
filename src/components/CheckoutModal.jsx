import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { apiFetch, getMediaUrl } from "../api/client";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  useUpdateCart,
  useCheckout,
  useInitiatePayment,
  usePaymentStatus,
} from "../hooks/useApi";
import PromoCodeInput from "./PromoCodeInput";
import AddressSelector from "./AddressSelector";

// Иконка маркера
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Центр по умолчанию: Узбекистан, Джизак
const defaultCenter = { lat: 40.125, lng: 67.88 };

// Границы зоны доставки (Джизакская область)
const DELIVERY_ZONE = {
  minLat: 39.8,
  maxLat: 41.2,
  minLng: 66.5,
  maxLng: 69.0,
};

// Проверка находится ли точка в зоне доставки
function isInDeliveryZone(lat, lng) {
  return (
    lat >= DELIVERY_ZONE.minLat &&
    lat <= DELIVERY_ZONE.maxLat &&
    lng >= DELIVERY_ZONE.minLng &&
    lng <= DELIVERY_ZONE.maxLng
  );
}

// Пункты самовывоза
const PICKUP_POINTS = [
  {
    id: 1,
    title: "Kyoto Sushi",
    address: "Джизак, ул. Орзу Махмудов, 11",
    lat: 40.1288875,
    lng: 67.8244219,
  },
];

function ClickHandler({ onChangePosition }) {
  useMapEvents({
    click(e) {
      onChangePosition(e.latlng);
    },
  });
  return null;
}

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function CheckoutModal({
  isOpen,
  product,
  cart,
  initData,
  onConfirm,
  onClose,
  onCartUpdated,
}) {
  const { theme } = useTheme();
  const { t } = useLanguage();

  const [quantity, setQuantity] = useState(1);
  const [deliveryType, setDeliveryType] = useState("pickup");
  const [selectedPickupId, setSelectedPickupId] = useState(null);
  const [addressText, setAddressText] = useState("");
  const [coords, setCoords] = useState(null);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState(null); // New state for address ID
  const [locLoading, setLocLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isAddressSelectorMode, setIsAddressSelectorMode] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'pending', 'success', 'error'
  const [paymentMessage, setPaymentMessage] = useState("");
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [calculatedDeliveryPrice, setCalculatedDeliveryPrice] = useState(15000);
  const [calculatedDistance, setCalculatedDistance] = useState(null);

  // React Query мутации (после объявления states)
  const updateCartMutation = useUpdateCart();
  const checkoutMutation = useCheckout();
  const initiatePaymentMutation = useInitiatePayment();
  const { data: paymentStatusData } = usePaymentStatus(currentOrderId, !!currentOrderId);

  // Обработка выбора сохраненного адреса
  function handleSelectSavedAddress(addr) {
    if (!addr) {
      setCoords(null);
      setAddressText("");
      setSelectedSavedAddressId(null);
      return;
    }
    setCoords({ lat: addr.latitude, lng: addr.longitude });
    setAddressText(addr.address_text);
    setSelectedSavedAddressId(addr.id); // Save the ID

    // Проверка зоны
    if (!isInDeliveryZone(addr.latitude, addr.longitude)) {
      setErrorMessage(t('checkout.outOfZone'));
    } else {
      setErrorMessage("");
    }
  }

  // Режим работы: с одним товаром (product) или со всей корзиной (!product)
  const isCartMode = !product;

  // Находим товар в корзине или используем переданный product
  const cartItem = product ? cart?.items?.find(i => i.product.id === product?.id) : null;
  const displayProduct = product || (cart?.items?.[0]?.product);
  const displayQuantity = cartItem?.quantity || quantity;

  // Для режима корзины - считаем итого из корзины
  const cartItemsTotal = cart?.items_total_price ?? cart?.total_price ?? 0;
  const cartItems = cart?.items || [];

  useEffect(() => {
    if (cartItem) {
      setQuantity(cartItem.quantity);
    } else {
      setQuantity(1);
    }
  }, [cartItem, isOpen]);

  // Dynamic Delivery Price Calculation
  useEffect(() => {
    if (deliveryType === "delivery" && coords) {
      apiFetch("/api/orders/calculate-delivery/", {
        method: "POST",
        body: { latitude: coords.lat, longitude: coords.lng },
      })
        .then((res) => {
          if (res.price !== undefined) {
            setCalculatedDeliveryPrice(res.price);
            setCalculatedDistance(res.distance);
          }
        })
        .catch((err) => console.error("Price calculation error:", err));
    } else {
      // Reset to base price if not delivery or no coords
      // But maybe we should fetch the base price from settings? 
      // For now keep hardcoded fallback or wait for first fetch
      if (deliveryType !== "delivery") {
        setCalculatedDeliveryPrice(15000);
        setCalculatedDistance(null);
      }
    }
  }, [coords, deliveryType]);

  // Для режима корзины проверяем есть ли товары, для режима продукта - есть ли product
  if (!isOpen) return null;
  if (isCartMode && cartItems.length === 0) return null;
  if (!isCartMode && !displayProduct) return null;

  // Расчёт цены
  const itemPrice = isCartMode ? cartItemsTotal : (displayProduct.price * displayQuantity);
  const deliveryCost = deliveryType === "delivery" ? calculatedDeliveryPrice : 0;
  const totalPrice = itemPrice + deliveryCost;

  const selectedPickup = PICKUP_POINTS.find(p => p.id === selectedPickupId);
  const mapCenter = coords || defaultCenter;

  // Поиск адреса
  async function handleSearchChange(value) {
    setSearchQuery(value);
    setAddressText(value);
    setSelectedSavedAddressId(null); // Clear ID on manual change

    if (value.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    try {
      setIsSearching(true);
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q", value + ", Uzbekistan");
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "5");

      const res = await fetch(url.toString(), {
        headers: { "Accept-Language": "ru" },
      });
      const data = await res.json();
      setSuggestions(
        data.map((item) => ({
          label: item.display_name,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
        }))
      );
    } catch (e) {
      console.error("geocode search error", e);
    } finally {
      setIsSearching(false);
    }
  }

  function handleSelectSuggestion(s) {
    setSuggestions([]);
    setSearchQuery(s.label);
    setAddressText(s.label);
    setCoords({ lat: s.lat, lng: s.lon });
    setSelectedSavedAddressId(null); // Clear ID on suggestion select (it's new data)

    // Проверка зоны доставки
    if (!isInDeliveryZone(s.lat, s.lon)) {
      setErrorMessage(t('checkout.outOfZone'));
    } else {
      setErrorMessage("");
    }
  }

  // Определить местоположение
  function handleGeoLocate() {
    if (!navigator.geolocation) return;
    setLocLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const newCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setCoords(newCoords);
        setSelectedSavedAddressId(null); // Clear ID on geolocation

        try {
          const url = new URL("https://nominatim.openstreetmap.org/reverse");
          url.searchParams.set("lat", newCoords.lat);
          url.searchParams.set("lon", newCoords.lng);
          url.searchParams.set("format", "json");

          const res = await fetch(url.toString(), {
            headers: { "Accept-Language": "ru" },
          });
          const data = await res.json();

          if (data?.display_name) {
            setSearchQuery(data.display_name);
            setAddressText(data.display_name);

            // Проверка зоны доставки
            if (!isInDeliveryZone(newCoords.lat, newCoords.lng)) {
              setErrorMessage(t('checkout.outOfZone'));
            } else {
              setErrorMessage("");
            }
          }
        } catch (e) {
          console.error("reverse geocode error", e);
        } finally {
          setLocLoading(false);
        }
      },
      (err) => {
        console.error("geolocation error", err);
        setLocLoading(false);
      }
    );
  }

  // Изменение количества
  async function handleChangeQuantity(delta) {
    const newQty = Math.max(1, displayQuantity + delta);
    setQuantity(newQty);

    if (cartItem && initData) {
      try {
        await apiFetch("/api/orders/cart/item/", {
          initData,
          method: "PATCH",
          body: { item_id: cartItem.id, action: delta > 0 ? "inc" : "dec" },
        });
        if (onCartUpdated) onCartUpdated();
      } catch (e) {
        console.error("quantity change error", e);
      }
    }
  }

  // Изменение количества товара в корзине
  async function handleChangeItemQuantity(itemId, delta) {
    if (!initData) return;

    try {
      await apiFetch("/api/orders/cart/item/", {
        initData,
        method: "PATCH",
        body: { item_id: itemId, action: delta > 0 ? "inc" : "dec" },
      });
      if (onCartUpdated) onCartUpdated();
    } catch (e) {
      console.error("item quantity change error", e);
    }
  }

  // Оформить заказ
  async function handleCheckout() {
    console.log("handleCheckout called with paymentMethod:", paymentMethod);
    console.log("initData:", initData);

    if (!initData) {
      console.error("initData is missing!");
      setErrorMessage("Ошибка: данные Telegram не загружены");
      return;
    }

    // Сбрасываем ошибку
    setErrorMessage("");

    let finalAddress = "";
    let finalCoords = null;

    if (deliveryType === "pickup") {
      if (!selectedPickup) {
        setErrorMessage(t('checkout.selectPickupPoint'));
        return;
      }
      finalAddress = selectedPickup.address;
      finalCoords = { lat: selectedPickup.lat, lng: selectedPickup.lng };
    } else {
      if (!coords || !addressText) {
        setErrorMessage(t('checkout.selectAddress'));
        return;
      }
      // Проверка зоны доставки
      if (!isInDeliveryZone(coords.lat, coords.lng)) {
        setErrorMessage(t('checkout.outOfZone'));
        return;
      }
      finalAddress = addressText;
      finalCoords = coords;
    }

    setCheckoutLoading(true);

    try {
      // Сначала обновляем корзину с адресом (React Query мутация)
      console.log("📝 Step 1: Updating cart with delivery info...");
      await updateCartMutation.mutateAsync({
        delivery_type: deliveryType,
        address_text: finalAddress,
        latitude: finalCoords.lat,
        longitude: finalCoords.lng,
        address_id: selectedSavedAddressId, // Send ID if available
      });
      console.log("✅ Step 1 COMPLETE: Cart updated");

      // Затем оформляем заказ (React Query мутация)
      console.log("📝 Step 2: Creating order (checkout)...");
      const response = await checkoutMutation.mutateAsync({
        delivery_type: deliveryType,
        address_text: finalAddress,
        latitude: finalCoords.lat,
        longitude: finalCoords.lng,
        address_id: selectedSavedAddressId, // Send ID if available
        payment_method: paymentMethod,
      });
      console.log("✅ Step 2 COMPLETE: Order created");
      console.log("Checkout response:", response);

      // Получаем ID первого активного заказа (только что созданный)
      const orderId = response?.active_orders?.[0]?.id;
      console.log("Order ID from active_orders:", orderId);
      console.log("Payment method:", paymentMethod);
      console.log("Checking: paymentMethod === 'online'?", paymentMethod === "online");
      console.log("Checking: orderId?", orderId);

      // Если выбрана онлайн оплата, инициируем платёж
      if ((paymentMethod === "online" || paymentMethod === "payme" || paymentMethod === "click") && orderId) {
        console.log("✓ Step 3: ONLINE PAYMENT FLOW START");
        console.log("  paymentMethod:", paymentMethod);
        console.log("  orderId:", orderId);

        setCurrentOrderId(orderId);
        setPaymentStatus("pending");
        setPaymentMessage("⏳ Подготавливаем платеж... Не закрывайте это окно");
        setCheckoutLoading(true);

        try {
          console.log("📝 Step 3a: Initiating payment session...");
          const paymentResponse = await initiatePaymentMutation.mutateAsync({
            orderId,
            provider: paymentMethod
          });

          console.log("✅ Step 3a COMPLETE: Payment initiated");
          console.log("  Response:", paymentResponse);

          if (paymentResponse?.success && paymentResponse?.payment_url) {
            console.log("✅ Step 3b: Payment URL received");
            console.log("  URL:", paymentResponse.payment_url);

            // Обновляем корзину и заказ
            if (onCartUpdated) {
              console.log("📞 Calling onCartUpdated()");
              onCartUpdated();
            }
            if (onConfirm) {
              console.log("📞 Calling onConfirm()");
              onConfirm(response.active_orders[0]);
            }

            // Показываем статус "Переход на платеж..."
            setPaymentMessage("⏳ Переход на платежную платформу...");
            setPaymentStatus("pending");

            // Задержка для уверенности что все успело инициализироваться
            console.log("⏳ Waiting 500ms before redirect...");
            await new Promise(resolve => setTimeout(resolve, 500));

            console.log("🚀 NOW REDIRECTING TO PAYMENT PAGE");
            console.log("  window.location.href =", paymentResponse.payment_url);

            // РЕДИРЕКТ на платежную страницу
            window.location.href = paymentResponse.payment_url;

            return;
          } else {
            console.error("❌ Invalid payment response!");
            console.error("  success:", paymentResponse?.success);
            console.error("  payment_url:", paymentResponse?.payment_url);
            console.error("  full response:", paymentResponse);
            const errorMsg = paymentResponse?.error || "Unknown error in payment response";
            setErrorMessage("Ошибка при инициировании платежа: " + errorMsg);
            setPaymentStatus("error");
            setPaymentMessage("❌ Ошибка: " + errorMsg);
            setCheckoutLoading(false);
          }
        } catch (e) {
          console.error("❌ PAYMENT INITIATION ERROR!");
          console.error("  Error:", e);
          console.error("  Message:", e.message);
          console.error("  Stack:", e.stack);
          setErrorMessage("Ошибка при инициировании платежа: " + e.message);
          setPaymentStatus("error");
          setPaymentMessage("❌ Ошибка: " + e.message);
          setCheckoutLoading(false);
        }
      } else {
        console.log("✓ Step 3: CASH PAYMENT FLOW");
        console.log("  paymentMethod:", paymentMethod);
        console.log("  orderId:", orderId);
        console.log("✓ Entering cash payment flow");
        // Для обычной оплаты просто закрываем модал
        if (onCartUpdated) onCartUpdated();
        if (onConfirm) onConfirm(response.active_orders?.[0] || response);
        onClose();
      }
    } catch (e) {
      console.error("checkout error", e);
      setErrorMessage("Ошибка при оформлении заказа: " + e.message);
    } finally {
      setCheckoutLoading(false);
    }
  }

  // Опрос статуса платежа
  function startPaymentStatusPolling(orderId) {
    const maxAttempts = 30; // 1 минута (30 * 2 сек)
    let attempts = 0;

    setPaymentStatus('pending');
    setPaymentMessage('Обрабатываем ваш платеж...');

    const pollInterval = setInterval(async () => {
      attempts++;

      try {
        const status = await apiFetch(`/api/orders/payment-status/${orderId}/`, {
          initData,
        });

        console.log(`[Payment Status Check ${attempts}/${maxAttempts}]`, status);

        // ✅ УСПЕХ
        if (status?.payment_status === "paid") {
          clearInterval(pollInterval);
          console.log("✓ Payment successful!");
          setPaymentStatus('success');
          setPaymentMessage('✓ Платеж успешно обработан!');

          // Обновить заказы в главном приложении
          setTimeout(() => {
            if (onCartUpdated) onCartUpdated();
          }, 1000);

          return;
        }

        // ❌ ОШИБКА
        if (status?.payment_status === "failed" || status?.payment_status === "canceled") {
          clearInterval(pollInterval);
          console.log("✗ Payment failed!");
          setPaymentStatus('error');
          setPaymentMessage('Платеж не прошел. Попробуйте еще раз');
          return;
        }

      } catch (error) {
        console.error("Error checking payment status:", error);
      }

      // ⏱️ TIMEOUT
      if (attempts >= maxAttempts) {
        clearInterval(pollInterval);
        setPaymentStatus('error');
        setPaymentMessage('Ожидание статуса платежа истекло. Проверьте статус в заказах');
      }
    }, 2000);
  }

  // Проверка готовности к оформлению
  const canCheckout = deliveryType === "pickup"
    ? selectedPickup
    : (coords && addressText);

  return (
    <>
      {/* Backdrop for Desktop */}
      <div
        className="hidden md:block z-[90] fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className={`z-[100] fixed inset-0 flex flex-col transition-all duration-300
          md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
          md:w-full md:max-w-lg md:h-[85vh] md:rounded-3xl md:shadow-2xl md:overflow-hidden
          ${theme === 'light'
            ? 'bg-gradient-to-b from-gray-50 to-gray-100'
            : 'bg-gradient-to-b from-gray-900 to-black'
          }`}
        onClick={(e) => {
          // Если нажали на сам div (не на дочерние элементы) И платеж не идет - закрыть
          if (e.target === e.currentTarget && paymentStatus !== "pending") {
            // На десктопе клик по самому модальному окну не должен закрывать его,
            // закрытие происходит по клику на backdrop
            if (window.innerWidth < 768) onClose();
          }
        }}
      >
        {/* Верхний бар */}
        <div className="relative flex justify-between items-center bg-gradient-to-r from-red-600 via-red-700 to-red-800 shadow-xl px-4 pt-4 pb-3 text-white">
          {/* Декоративная волна снизу */}
          <svg className="bottom-0 left-0 absolute w-full h-3" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" className={theme === 'light' ? 'fill-gray-50/30' : 'fill-black/20'} />
          </svg>
          <div className="flex items-center gap-3">
            <div className="flex justify-center items-center bg-white/20 shadow-lg backdrop-blur-sm rounded-xl w-10 h-10">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[16px] tracking-wide">KYOTO SUSHI</span>
              <span className="text-[11px] text-red-200/80">{t('checkout.title')}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={paymentStatus === "pending"}
            className={`flex justify-center items-center backdrop-blur-sm rounded-xl w-10 h-10 transition-all duration-200 shadow-lg ${paymentStatus === "pending"
              ? "bg-gray-400/15 cursor-not-allowed opacity-50"
              : "bg-white/15 hover:bg-white/25"
              }`}
            title={paymentStatus === "pending" ? t('checkout.waitPayment') : t('common.close')}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Контент */}
        <div className="flex-1 space-y-4 p-4 pb-24 overflow-y-auto scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {/* Товары */}
          <div className={`rounded-2xl p-4 transition-colors duration-300 ${theme === 'light'
            ? 'bg-white shadow-lg border border-gray-200'
            : 'premium-card'
            }`}>
            {isCartMode ? (
              // Режим корзины - показываем все товары
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex justify-center items-center bg-gradient-to-br from-red-500 to-red-600 shadow-lg shadow-red-500/30 rounded-lg w-8 h-8">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{t('checkout.yourOrder')}</h3>
                  <span className="bg-red-500/20 ml-auto px-2 py-0.5 rounded-full font-medium text-red-500 text-xs">
                    {cartItems.length} {t('cart.items')}
                  </span>
                </div>
                {cartItems.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex gap-3 items-center py-3 ${index !== cartItems.length - 1
                      ? theme === 'light' ? 'border-b border-gray-200' : 'border-b border-gray-700/50'
                      : ''
                      }`}
                  >
                    {item.product.image && (
                      <img
                        src={getMediaUrl(item.product.image)}
                        alt={item.product.name}
                        className="flex-shrink-0 shadow-lg rounded-xl w-14 h-14 object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={`font-medium text-sm truncate ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                          {item.product.name}
                        </h4>
                        {/* Бейдж акции */}
                        {item.product.has_promotion && item.product.promotion_info?.discount_type === 'percentage' && (
                          <div className="flex-shrink-0 px-1.5 py-0.5 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded shadow-md">
                            <span className="text-[9px] font-extrabold text-white">
                              🔥-{item.product.promotion_info.discount_value}%
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Цены */}
                      {item.product.has_promotion ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-400 line-through">
                            {(item.product.price * item.quantity).toLocaleString("ru-RU")}
                          </span>
                          <span className="font-bold text-sm text-red-500">
                            {(item.price * item.quantity).toLocaleString("ru-RU")} {t('common.sum')}
                          </span>
                        </div>
                      ) : (
                        <div className="font-bold text-sm text-red-500">
                          {(item.price * item.quantity).toLocaleString("ru-RU")} {t('common.sum')}
                        </div>
                      )}
                    </div>
                    {/* Кнопки изменения количества */}
                    <div className={`flex items-center gap-2 rounded-xl p-1 ${theme === 'light' ? 'bg-gray-100' : 'bg-gray-800/80'
                      }`}>
                      <button
                        type="button"
                        onClick={() => handleChangeItemQuantity(item.id, -1)}
                        disabled={item.quantity <= 1}
                        className={`w-8 h-8 rounded-lg font-bold disabled:opacity-30 transition-all duration-200 flex items-center justify-center ${theme === 'light'
                          ? 'bg-gray-200 hover:bg-red-500 hover:text-white text-gray-700 disabled:hover:bg-gray-200 disabled:hover:text-gray-700'
                          : 'bg-gray-700 hover:bg-red-600 text-white disabled:hover:bg-gray-700'
                          }`}
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                        </svg>
                      </button>
                      <span className={`font-bold text-sm w-6 text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleChangeItemQuantity(item.id, 1)}
                        className="flex justify-center items-center bg-red-600 hover:bg-red-500 shadow-md shadow-red-500/30 rounded-lg w-8 h-8 font-bold text-white transition-all duration-200"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // Режим одного товара
              <>
                <div className="flex gap-4">
                  {displayProduct.image && (
                    <div className="relative">
                      <img
                        src={getMediaUrl(displayProduct.image)}
                        alt={displayProduct.name}
                        className="shadow-xl rounded-2xl w-24 h-24 object-cover"
                      />
                      {/* Бейдж акции на изображении */}
                      {displayProduct.has_promotion && displayProduct.promotion_info?.discount_type === 'percentage' && (
                        <div className="absolute -top-2 -left-2 px-2 py-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-lg shadow-lg animate-pulse">
                          <span className="text-[10px] font-extrabold text-white">
                            🔥-{displayProduct.promotion_info.discount_value}%
                          </span>
                        </div>
                      )}
                      <div className="-right-2 -bottom-2 absolute bg-gradient-to-r from-red-500 to-red-600 shadow-lg px-2 py-1 rounded-lg">
                        <span className="font-bold text-white text-xs">{displayQuantity} {t('checkout.quantity')}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-bold text-lg leading-tight flex-1 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        {displayProduct.name}
                      </h3>
                      {/* Бейдж акции рядом с названием */}
                      {displayProduct.has_promotion && displayProduct.promotion_info?.discount_type === 'percentage' && (
                        <div className="flex-shrink-0 px-2 py-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded shadow-md">
                          <span className="text-[9px] font-extrabold text-white">
                            🔥-{displayProduct.promotion_info.discount_value}%
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Цены с учетом акции */}
                    {displayProduct.has_promotion ? (
                      <div className="mt-2">
                        {/* Старая цена */}
                        <div className="text-xs text-gray-400 line-through">
                          {displayProduct.price.toLocaleString("ru-RU")} {t('common.sum')}
                        </div>
                        {/* Новая цена */}
                        <div className="flex items-baseline gap-1">
                          <span className="font-bold text-red-500 text-2xl">
                            {displayProduct.discounted_price.toLocaleString("ru-RU")}
                          </span>
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>{t('common.sum')}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-1 mt-2">
                        <span className="font-bold text-red-500 text-2xl">
                          {displayProduct.price.toLocaleString("ru-RU")}
                        </span>
                        <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>{t('common.sum')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Количество */}
                <div className={`flex items-center justify-between mt-4 pt-4 border-t ${theme === 'light' ? 'border-gray-200' : 'border-gray-700/50'
                  }`}>
                  <span className={`font-medium ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>{t('checkout.quantityLabel')}</span>
                  <div className={`flex items-center gap-3 rounded-xl p-1 ${theme === 'light' ? 'bg-gray-100' : 'bg-gray-800/80'
                    }`}>
                    <button
                      type="button"
                      onClick={() => handleChangeQuantity(-1)}
                      disabled={displayQuantity <= 1}
                      className={`w-10 h-10 rounded-lg text-xl font-bold disabled:opacity-30 transition-all duration-200 flex items-center justify-center ${theme === 'light'
                        ? 'bg-gray-200 hover:bg-red-500 hover:text-white text-gray-700 disabled:hover:bg-gray-200 disabled:hover:text-gray-700'
                        : 'bg-gray-700 hover:bg-red-600 text-white disabled:hover:bg-gray-700'
                        }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                      </svg>
                    </button>
                    <span className={`font-bold text-xl w-10 text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                      {displayQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleChangeQuantity(1)}
                      className="flex justify-center items-center bg-red-600 hover:bg-red-500 shadow-lg shadow-red-500/30 rounded-lg w-10 h-10 font-bold text-white text-xl transition-all duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Тип доставки */}
          <div className={`rounded-2xl p-4 transition-colors duration-300 ${theme === 'light'
            ? 'bg-white shadow-lg border border-gray-200'
            : 'premium-card'
            }`}>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex justify-center items-center bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-orange-500/30 rounded-lg w-8 h-8">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
              </div>
              <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{t('checkout.deliveryMethod')}</h3>
            </div>
            <div className="gap-3 grid grid-cols-2">
              <button
                type="button"
                onClick={() => { setDeliveryType("pickup"); setErrorMessage(""); }}
                className={
                  "py-4 rounded-xl border-2 transition-all flex flex-col items-center relative overflow-hidden " +
                  (deliveryType === "pickup"
                    ? "border-red-500 bg-gradient-to-br from-red-500/20 to-red-600/10 shadow-lg shadow-red-500/20"
                    : theme === 'light'
                      ? "border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 hover:bg-gray-100"
                      : "border-gray-700 bg-gray-800/40 text-gray-300 hover:border-gray-600 hover:bg-gray-800/60")
                }
              >
                {deliveryType === "pickup" && (
                  <div className="top-2 right-2 absolute flex justify-center items-center bg-red-500 shadow-md rounded-full w-5 h-5">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className={`w-12 h-12 rounded-xl mb-2 flex items-center justify-center ${deliveryType === "pickup" ? "bg-red-500/30" : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                  }`}>
                  <svg className={`w-6 h-6 ${deliveryType === "pickup" ? "text-red-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <span className={`font-semibold ${deliveryType === "pickup" ? (theme === 'light' ? 'text-gray-900' : 'text-white') : ''}`}>{t('checkout.pickup')}</span>
                <span className="mt-1 font-medium text-green-500 text-xs">{t('common.free')}</span>
              </button>
              <button
                type="button"
                onClick={() => { setDeliveryType("delivery"); setErrorMessage(""); }}
                className={
                  "py-4 rounded-xl border-2 transition-all flex flex-col items-center relative overflow-hidden " +
                  (deliveryType === "delivery"
                    ? "border-red-500 bg-gradient-to-br from-red-500/20 to-red-600/10 shadow-lg shadow-red-500/20"
                    : theme === 'light'
                      ? "border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 hover:bg-gray-100"
                      : "border-gray-700 bg-gray-800/40 text-gray-300 hover:border-gray-600 hover:bg-gray-800/60")
                }
              >
                {deliveryType === "delivery" && (
                  <div className="top-2 right-2 absolute flex justify-center items-center bg-red-500 shadow-md rounded-full w-5 h-5">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className={`w-12 h-12 rounded-xl mb-2 flex items-center justify-center ${deliveryType === "delivery" ? "bg-red-500/30" : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                  }`}>
                  <svg className={`w-6 h-6 ${deliveryType === "delivery" ? "text-red-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                <span className={`font-semibold ${deliveryType === "delivery" ? (theme === 'light' ? 'text-gray-900' : 'text-white') : ''}`}>{t('checkout.delivery')}</span>
                <span className="mt-1 font-medium text-amber-500 text-xs">
                  {calculatedDeliveryPrice.toLocaleString("ru-RU")} {t('common.sum')}
                  {calculatedDistance && ` (~${calculatedDistance} км)`}
                </span>
              </button>
            </div>
          </div>

          {/* Самовывоз - выбор пункта */}
          {deliveryType === "pickup" && (
            <div className={`rounded-2xl p-4 transition-colors duration-300 ${theme === 'light'
              ? 'bg-white shadow-lg border border-gray-200'
              : 'premium-card'
              }`}>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex justify-center items-center bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/30 shadow-lg rounded-lg w-8 h-8">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Пункт самовывоза</h3>
              </div>
              <div className="space-y-3">
                {PICKUP_POINTS.map((point) => (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => { setSelectedPickupId(point.id); setErrorMessage(""); }}
                    className={
                      "w-full rounded-xl border-2 px-4 py-4 text-left transition-all relative " +
                      (selectedPickupId === point.id
                        ? "border-red-500 bg-gradient-to-br from-red-500/20 to-red-600/10 shadow-lg shadow-red-500/10"
                        : theme === 'light'
                          ? "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                          : "border-gray-700 bg-gray-800/30 hover:bg-gray-700/40 hover:border-gray-600")
                    }
                  >
                    {selectedPickupId === point.id && (
                      <div className="top-3 right-3 absolute flex justify-center items-center bg-red-500 shadow-md rounded-full w-6 h-6">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className={`font-bold flex items-center pr-8 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                      <div className={`w-8 h-8 rounded-lg mr-3 flex items-center justify-center ${selectedPickupId === point.id
                        ? "bg-red-500/30"
                        : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                        }`}>
                        <svg className={`w-4 h-4 ${selectedPickupId === point.id ? "text-red-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      {point.title}
                    </div>
                    <div className={`mt-2 text-sm flex items-center ml-11 ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                      <svg className={`w-4 h-4 mr-2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {point.address}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Доставка - карта */}
          {deliveryType === "delivery" && (
            <div className={`rounded-2xl p-4 transition-colors duration-300 ${theme === 'light'
              ? 'bg-white shadow-lg border border-gray-200'
              : 'premium-card'
              }`}>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex justify-center items-center bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/30 shadow-lg rounded-lg w-8 h-8">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Адрес доставки</h3>
              </div>

              {/* Выбор режима адреса */}
              {isAddressSelectorMode ? (
                <div className="mb-4">
                  <AddressSelector
                    initData={initData}
                    selectedAddressId={selectedSavedAddressId}
                    onSelectAddress={handleSelectSavedAddress}
                    onAddNew={() => setIsAddressSelectorMode(false)}
                  />
                </div>
              ) : (
                <div className="mb-4">
                  <button
                    onClick={() => setIsAddressSelectorMode(true)}
                    className={`mb-3 text-sm flex items-center ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'
                      }`}
                  >
                    <svg className="mr-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Назад к сохраненным адресам
                  </button>
                  {/* Manual entry continues below */}

                  {/* Поиск адреса */}
                  <div className="relative mb-3">
                    <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-400'}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      placeholder={t('checkout.searchAddress')}
                      className={`w-full border-2 rounded-xl pl-11 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all ${theme === 'light'
                        ? 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                        : 'bg-gray-800/60 border-gray-700 text-white placeholder-gray-500'
                        }`}
                    />
                    {suggestions.length > 0 && (
                      <div className={`absolute z-9999 w-full border-2 rounded-xl mt-2 shadow-2xl max-h-48 overflow-y-auto scrollbar-hide ${theme === 'light'
                        ? 'bg-white border-gray-200'
                        : 'bg-gray-800 border-gray-700'
                        }`}>
                        {suggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectSuggestion(s)}
                            className={`w-full text-left px-4 py-3 text-sm transition-colors first:rounded-t-xl last:rounded-b-xl flex items-center gap-2 ${theme === 'light'
                              ? 'text-gray-900 hover:bg-gray-100'
                              : 'text-white hover:bg-gray-700/60'
                              }`}
                          >
                            <svg className={`w-4 h-4 flex-shrink-0 ${theme === 'light' ? 'text-gray-400' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            <span className="line-clamp-2">{s.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {isSearching && (
                      <div className={`mt-3 text-xs flex items-center ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                        <div className="mr-2 border-2 border-red-500 border-t-transparent rounded-full w-4 h-4 animate-spin"></div>
                        Идёт поиск…
                      </div>
                    )}
                  </div>

                  {/* Карта */}
                  <div className={`border-2 rounded-xl overflow-hidden mb-3 shadow-lg ${theme === 'light' ? 'border-gray-200' : 'border-gray-700'
                    }`}>
                    <MapContainer
                      center={mapCenter}
                      zoom={14}
                      scrollWheelZoom={false}
                      style={{ height: 200, width: "100%" }}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <MapRecenter center={mapCenter} />
                      <ClickHandler onChangePosition={setCoords} />
                      {coords && <Marker position={coords} icon={markerIcon} />}
                    </MapContainer>
                  </div>

                  {/* Кнопка определить место */}
                  <button
                    type="button"
                    onClick={handleGeoLocate}
                    disabled={locLoading}
                    className={`w-full flex items-center justify-center gap-2 border-2 rounded-xl px-4 py-3.5 transition-all duration-200 shadow-md ${theme === 'light'
                      ? 'bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 border-gray-300 text-gray-700'
                      : 'bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 border-gray-600 text-white'
                      }`}
                  >
                    {locLoading ? (
                      <div className={`animate-spin rounded-full h-5 w-5 border-2 border-t-transparent ${theme === 'light' ? 'border-gray-700' : 'border-white'
                        }`}></div>
                    ) : (
                      <>
                        <div className="flex justify-center items-center bg-blue-500/30 rounded-lg w-7 h-7">
                          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <span className="font-medium">{t('checkout.detectLocation')}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Предупреждение */}
          {errorMessage && (
            <div className={`rounded-2xl p-4 flex items-center gap-3 animate-pulse ${theme === 'light'
              ? 'bg-red-50 border border-red-200'
              : 'bg-red-900/30 border border-red-500/30'
              }`}>
              <div className="flex flex-shrink-0 justify-center items-center bg-red-500/20 rounded-xl w-10 h-10">
                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className={`font-medium text-sm ${theme === 'light' ? 'text-red-700' : 'text-red-400'}`}>
                  {errorMessage}
                </p>
                {!errorMessage.includes("области") && (
                  <p className={`text-xs mt-0.5 ${theme === 'light' ? 'text-red-600/70' : 'text-red-400/70'}`}>
                    Пожалуйста, укажите {deliveryType === 'pickup' ? 'пункт самовывоза' : 'адрес доставки'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage("")}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${theme === 'light'
                  ? 'hover:bg-red-100 text-red-500'
                  : 'hover:bg-red-800/50 text-red-400'
                  }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Промокод */}
          {isCartMode && (
            <div className={`rounded-2xl p-4 transition-colors duration-300 ${theme === 'light'
              ? 'bg-white shadow-lg border border-gray-200'
              : 'premium-card'
              }`}>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex justify-center items-center bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/30 rounded-lg w-8 h-8">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{t('checkout.promoCode')}</h3>
              </div>
              <PromoCodeInput
                onApply={(result) => {
                  // Обновить корзину после применения промокода
                  if (onCartUpdated) onCartUpdated();
                }}
                initData={initData}
              />
            </div>
          )}

          {/* Итого */}
          <div className={`rounded-2xl p-4 transition-colors duration-300 ${theme === 'light'
            ? 'bg-white shadow-lg border border-red-200'
            : 'premium-card border border-red-500/20'
            }`}>
            <div className="space-y-3">
              {isCartMode ? (
                <div className={`flex justify-between items-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                  <div className="flex items-center gap-2">
                    <svg className={`w-5 h-5 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>{t('cart.title')} ({cartItems.length} {t('checkout.quantity')})</span>
                  </div>
                  <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{itemPrice.toLocaleString("ru-RU")} {t('common.sum')}</span>
                </div>
              ) : (
                <div className={`flex justify-between items-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                  <div className="flex items-center gap-2">
                    <svg className={`w-5 h-5 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>{displayProduct.name} × {displayQuantity}</span>
                  </div>
                  <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{itemPrice.toLocaleString("ru-RU")} {t('common.sum')}</span>
                </div>
              )}
              <div className={`flex justify-between items-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                <div className="flex items-center gap-2">
                  <svg className={`w-5 h-5 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                  <span>{t('checkout.delivery')}</span>
                </div>
                <span className={`font-semibold ${deliveryCost === 0 ? 'text-green-500' : theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  {deliveryCost > 0 ? `${deliveryCost.toLocaleString("ru-RU")} ${t('common.sum')}` : t('common.free')}
                </span>
              </div>

              {/* Скидка по промокоду */}
              {cart?.discount_amount > 0 && (
                <div className={`flex justify-between items-center ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    <span>{t('promotions.discount')} ({cart.promo_code_info?.code})</span>
                  </div>
                  <span className="font-semibold">-{cart.discount_amount.toLocaleString("ru-RU")} {t('common.sum')}</span>
                </div>
              )}

              {/* Итого выделено */}
              <div className={`flex justify-between items-center pt-3 mt-1 border-t ${theme === 'light' ? 'border-gray-200' : 'border-gray-700/50'
                }`}>
                <span className={`font-semibold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{t('cart.total')}</span>
                <div className="flex items-baseline gap-1">
                  <span className="bg-clip-text bg-gradient-to-r from-red-500 to-amber-500 font-bold text-transparent text-2xl">
                    {(cart?.final_price || totalPrice).toLocaleString("ru-RU")}
                  </span>
                  <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>{t('common.sum')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Способ оплаты */}
          <div className={`rounded-2xl p-4 mb-4 transition-colors duration-300 ${theme === 'light'
            ? 'bg-white shadow-lg border border-gray-200'
            : 'premium-card'
            }`}>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex justify-center items-center bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/30 shadow-lg rounded-lg w-8 h-8">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{t('checkout.paymentMethod')}</h3>
            </div>
            <div className="space-y-3">
              {/* Наличные */}
              <button
                type="button"
                onClick={() => setPaymentMethod("cash")}
                className={
                  "w-full rounded-xl border-2 px-4 py-4 text-left transition-all relative " +
                  (paymentMethod === "cash"
                    ? "border-amber-500 bg-gradient-to-br from-amber-500/20 to-orange-600/10 shadow-lg shadow-amber-500/10"
                    : theme === 'light'
                      ? "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                      : "border-gray-700 bg-gray-800/30 hover:bg-gray-700/40 hover:border-gray-600")
                }
              >
                {paymentMethod === "cash" && (
                  <div className="top-3 right-3 absolute flex justify-center items-center bg-amber-500 shadow-md rounded-full w-6 h-6">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className={`font-bold flex items-center pr-8 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  <div className={`w-10 h-10 rounded-lg mr-3 flex items-center justify-center ${paymentMethod === "cash"
                    ? "bg-amber-500/30"
                    : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                    }`}>
                    <svg className={`w-5 h-5 ${paymentMethod === "cash" ? "text-amber-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  {t('checkout.cashOnDelivery')}
                </div>
              </button>

              {/* Картой Курьеру */}
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={
                  "w-full rounded-xl border-2 px-4 py-4 text-left transition-all relative " +
                  (paymentMethod === "card"
                    ? "border-blue-500 bg-gradient-to-br from-blue-500/20 to-indigo-600/10 shadow-lg shadow-blue-500/10"
                    : theme === 'light'
                      ? "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                      : "border-gray-700 bg-gray-800/30 hover:bg-gray-700/40 hover:border-gray-600")
                }
              >
                {paymentMethod === "card" && (
                  <div className="top-3 right-3 absolute flex justify-center items-center bg-blue-500 shadow-md rounded-full w-6 h-6">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className={`font-bold flex items-center pr-8 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  <div className={`w-10 h-10 rounded-lg mr-3 flex items-center justify-center ${paymentMethod === "card"
                    ? "bg-blue-500/30"
                    : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                    }`}>
                    <svg className={`w-5 h-5 ${paymentMethod === "card" ? "text-blue-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  {t('checkout.cardOnDelivery')}
                </div>
              </button>

              {/* Payme */}
              <button
                type="button"
                onClick={() => setPaymentMethod("payme")}
                className={
                  "w-full rounded-xl border-2 px-4 py-4 text-left transition-all relative " +
                  (paymentMethod === "payme"
                    ? "border-[#00CCCC] bg-gradient-to-br from-[#00CCCC]/20 to-teal-500/10 shadow-lg shadow-[#00CCCC]/10"
                    : theme === 'light'
                      ? "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                      : "border-gray-700 bg-gray-800/30 hover:bg-gray-700/40 hover:border-gray-600")
                }
              >
                {paymentMethod === "payme" && (
                  <div className="top-3 right-3 absolute flex justify-center items-center bg-[#00CCCC] shadow-md rounded-full w-6 h-6">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className={`font-bold flex items-center pr-8 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  <div className={`w-10 h-10 rounded-lg mr-3 flex items-center justify-center ${paymentMethod === "payme"
                    ? "bg-[#00CCCC]/30"
                    : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                    }`}>
                    {/* Payme Icon Placeholder (P) */}
                    <span className={`text-lg font-extrabold ${paymentMethod === "payme" ? "text-[#00CCCC]" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`}>P</span>
                  </div>
                  Payme
                </div>
                <div className={`mt-2 text-sm ml-13 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Оплата через приложение Telegram (Payme)
                </div>
              </button>

              {/* Click */}
              <button
                type="button"
                onClick={() => setPaymentMethod("click")}
                className={
                  "w-full rounded-xl border-2 px-4 py-4 text-left transition-all relative " +
                  (paymentMethod === "click"
                    ? "border-[#007AFF] bg-gradient-to-br from-[#007AFF]/20 to-blue-600/10 shadow-lg shadow-[#007AFF]/10"
                    : theme === 'light'
                      ? "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                      : "border-gray-700 bg-gray-800/30 hover:bg-gray-700/40 hover:border-gray-600")
                }
              >
                {paymentMethod === "click" && (
                  <div className="top-3 right-3 absolute flex justify-center items-center bg-[#007AFF] shadow-md rounded-full w-6 h-6">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                <div className={`font-bold flex items-center pr-8 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  <div className={`w-10 h-10 rounded-lg mr-3 flex items-center justify-center ${paymentMethod === "click"
                    ? "bg-[#007AFF]/30"
                    : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
                    }`}>
                    {/* Click Icon Placeholder (C) */}
                    <span className={`text-lg font-extrabold ${paymentMethod === "click" ? "text-[#007AFF]" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`}>C</span>
                  </div>
                  Click Up
                </div>
                <div className={`mt-2 text-sm ml-13 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Оплата через Click Evolution
                </div>
              </button>
            </div>
          </div>

          {/* Кнопка оформления */}
          <button
            type="button"
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className={
              "w-full py-4 rounded-2xl font-bold text-lg transition-all mb-4 relative overflow-hidden " +
              (checkoutLoading
                ? "bg-gray-700/60 text-gray-500 cursor-not-allowed"
                : "attractive-btn shimmer-btn text-white shadow-xl shadow-red-500/30")
            }
          >
            {checkoutLoading ? (
              <div className="flex justify-center items-center gap-3">
                <div className="border-2 border-white border-t-transparent rounded-full w-5 h-5 animate-spin"></div>
                <span>
                  {["online", "payme", "click"].includes(paymentMethod) ? t('checkout.preparingPayment') : t('checkout.processing')}
                </span>
              </div>
            ) : (
              <div className="flex justify-center items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>{t('checkout.placeOrder')} • {(cart?.final_price || totalPrice).toLocaleString("ru-RU")} {t('common.sum')}</span>
              </div>
            )}
          </button>
        </div>

        {/* Модал статуса платежа */}
        {paymentStatus && (
          <div className="z-[300] fixed inset-0 flex justify-center items-center bg-black/50 backdrop-blur-sm p-4">
            <div className={`rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl ${theme === 'light'
              ? 'bg-white'
              : 'bg-gray-900 border border-gray-800'}`}>

              {paymentStatus === 'pending' && (
                <>
                  <div className="flex justify-center mb-6">
                    <div className="relative flex justify-center items-center bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full w-16 h-16">
                      <div className="border-2 border-transparent border-t-purple-500 border-r-pink-500 rounded-full w-12 h-12 animate-spin"></div>
                    </div>
                  </div>
                  <h2 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Обрабатываем платеж
                  </h2>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-4`}>
                    {paymentMessage}
                  </p>
                  <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                    Не закрывайте браузер и не перезагружайте страницу
                  </p>
                </>
              )}

              {paymentStatus === 'success' && (
                <>
                  <div className="flex justify-center mb-6">
                    <div className="flex justify-center items-center bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-full w-16 h-16 animate-pulse">
                      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <h2 className={`text-2xl font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    ✓ Платеж успешен!
                  </h2>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-6`}>
                    Заказ #{currentOrderId} создан и ожидает подтверждения
                  </p>
                  <button
                    onClick={() => {
                      setPaymentStatus(null);
                      onClose();
                    }}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:shadow-green-500/30 hover:shadow-lg py-3 rounded-xl w-full font-semibold text-white transition-all"
                  >
                    Перейти к заказам
                  </button>
                </>
              )}

              {paymentStatus === 'error' && (
                <>
                  <div className="flex justify-center mb-6">
                    <div className="flex justify-center items-center bg-gradient-to-br from-red-500/20 to-orange-500/20 rounded-full w-16 h-16">
                      <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                  </div>
                  <h2 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    ✗ Ошибка платежа
                  </h2>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-6`}>
                    {paymentMessage}
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setPaymentStatus(null)}
                      className={`flex-1 py-2 rounded-lg font-semibold transition-all ${theme === 'light'
                        ? 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                        : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                    >
                      Отмена
                    </button>
                    <button
                      onClick={() => {
                        setPaymentStatus(null);
                        // Пользователь может попробовать еще раз
                        setPaymentMethod('cash'); // Reset to cash
                      }}
                      className="flex-1 bg-gradient-to-r from-red-500 to-orange-600 hover:shadow-lg hover:shadow-red-500/30 py-2 rounded-lg font-semibold text-white transition-all"
                    >
                      Попробовать снова
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div >
    </>
  );
}