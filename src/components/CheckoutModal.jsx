// src/components/CheckoutModal.jsx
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
  const [quantity, setQuantity] = useState(1);
  const [deliveryType, setDeliveryType] = useState("pickup");
  const [selectedPickupId, setSelectedPickupId] = useState(null);
  const [addressText, setAddressText] = useState("");
  const [coords, setCoords] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  // Для режима корзины проверяем есть ли товары, для режима продукта - есть ли product
  if (!isOpen) return null;
  if (isCartMode && cartItems.length === 0) return null;
  if (!isCartMode && !displayProduct) return null;

  // Расчёт цены
  const itemPrice = isCartMode ? cartItemsTotal : (displayProduct.price * displayQuantity);
  const deliveryCost = deliveryType === "delivery" ? 15000 : 0;
  const totalPrice = itemPrice + deliveryCost;

  const selectedPickup = PICKUP_POINTS.find(p => p.id === selectedPickupId);
  const mapCenter = coords || defaultCenter;

  // Поиск адреса
  async function handleSearchChange(value) {
    setSearchQuery(value);
    setAddressText(value);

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
    
    // Проверка зоны доставки
    if (!isInDeliveryZone(s.lat, s.lon)) {
      setErrorMessage("К сожалению, доставка за пределы Джизакской области не осуществляется");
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
              setErrorMessage("К сожалению, доставка за пределы Джизакской области не осуществляется");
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
    if (!initData) return;
    
    // Сбрасываем ошибку
    setErrorMessage("");

    let finalAddress = "";
    let finalCoords = null;

    if (deliveryType === "pickup") {
      if (!selectedPickup) {
        setErrorMessage("Выберите пункт самовывоза");
        return;
      }
      finalAddress = selectedPickup.address;
      finalCoords = { lat: selectedPickup.lat, lng: selectedPickup.lng };
    } else {
      if (!coords || !addressText) {
        setErrorMessage("Укажите адрес доставки");
        return;
      }
      // Проверка зоны доставки
      if (!isInDeliveryZone(coords.lat, coords.lng)) {
        setErrorMessage("К сожалению, доставка за пределы Джизакской области не осуществляется");
        return;
      }
      finalAddress = addressText;
      finalCoords = coords;
    }

    setCheckoutLoading(true);

    try {
      // Сначала обновляем корзину с адресом
      await apiFetch("/api/orders/cart/", {
        initData,
        method: "PATCH",
        body: {
          delivery_type: deliveryType,
          address_text: finalAddress,
          latitude: finalCoords.lat,
          longitude: finalCoords.lng,
        },
      });

      // Затем оформляем заказ
      const response = await apiFetch("/api/orders/checkout/", {
        initData,
        method: "POST",
        body: {
          delivery_type: deliveryType,
          address_text: finalAddress,
          latitude: finalCoords.lat,
          longitude: finalCoords.lng,
        },
      });

      console.log("Checkout response:", response);

      if (onCartUpdated) onCartUpdated();
      if (onConfirm) onConfirm(response);
      onClose();
    } catch (e) {
      console.error("checkout error", e);
      alert("Ошибка при оформлении заказа: " + e.message);
    } finally {
      setCheckoutLoading(false);
    }
  }

  // Проверка готовности к оформлению
  const canCheckout = deliveryType === "pickup" 
    ? selectedPickup 
    : (coords && addressText);

  return (
    <div className={`z-[100] fixed inset-0 flex flex-col transition-colors duration-300 ${
      theme === 'light' 
        ? 'bg-gradient-to-b from-gray-50 to-gray-100' 
        : 'bg-gradient-to-b from-gray-900 to-black'
    }`}>
      {/* Верхний бар */}
      <div className="relative flex justify-between items-center bg-gradient-to-r from-red-600 via-red-700 to-red-800 px-4 pt-4 pb-3 text-white shadow-xl">
        {/* Декоративная волна снизу */}
        <svg className="absolute bottom-0 left-0 w-full h-3" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" className={theme === 'light' ? 'fill-gray-50/30' : 'fill-black/20'} />
        </svg>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-[16px] tracking-wide">KYOTO SUSHI</span>
            <span className="text-[11px] text-red-200/80">Оформление заказа</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex justify-center items-center bg-white/15 hover:bg-white/25 backdrop-blur-sm rounded-xl w-10 h-10 transition-all duration-200 shadow-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Контент */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {/* Товары */}
        <div className={`rounded-2xl p-4 transition-colors duration-300 ${
          theme === 'light' 
            ? 'bg-white shadow-lg border border-gray-200' 
            : 'premium-card'
        }`}>
          {isCartMode ? (
            // Режим корзины - показываем все товары
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Ваш заказ</h3>
                <span className="ml-auto bg-red-500/20 text-red-500 px-2 py-0.5 rounded-full text-xs font-medium">
                  {cartItems.length} тов.
                </span>
              </div>
              {cartItems.map((item, index) => (
                <div 
                  key={item.id} 
                  className={`flex gap-3 items-center py-3 ${
                    index !== cartItems.length - 1 
                      ? theme === 'light' ? 'border-b border-gray-200' : 'border-b border-gray-700/50' 
                      : ''
                  }`}
                >
                  {item.product.image && (
                    <img
                      src={getMediaUrl(item.product.image)}
                      alt={item.product.name}
                      className="w-14 h-14 object-cover rounded-xl shadow-lg flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-medium text-sm truncate ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{item.product.name}</h4>
                    <div className="text-red-500 font-bold text-sm mt-0.5">
                      {(item.product.price * item.quantity).toLocaleString("ru-RU")} сум
                    </div>
                  </div>
                  {/* Кнопки изменения количества */}
                  <div className={`flex items-center gap-2 rounded-xl p-1 ${
                    theme === 'light' ? 'bg-gray-100' : 'bg-gray-800/80'
                  }`}>
                    <button
                      type="button"
                      onClick={() => handleChangeItemQuantity(item.id, -1)}
                      disabled={item.quantity <= 1}
                      className={`w-8 h-8 rounded-lg font-bold disabled:opacity-30 transition-all duration-200 flex items-center justify-center ${
                        theme === 'light' 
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
                      className="w-8 h-8 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold transition-all duration-200 flex items-center justify-center shadow-md shadow-red-500/30"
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
                      className="w-24 h-24 object-cover rounded-2xl shadow-xl"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-red-500 to-red-600 px-2 py-1 rounded-lg shadow-lg">
                      <span className="text-white text-xs font-bold">{displayQuantity} шт</span>
                    </div>
                  </div>
                )}
                <div className="flex-1">
                  <h3 className={`font-bold text-lg leading-tight ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{displayProduct.name}</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-red-500 font-bold text-2xl">
                      {displayProduct.price.toLocaleString("ru-RU")}
                    </span>
                    <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>сум</span>
                  </div>
                </div>
              </div>

              {/* Количество */}
              <div className={`flex items-center justify-between mt-4 pt-4 border-t ${
                theme === 'light' ? 'border-gray-200' : 'border-gray-700/50'
              }`}>
                <span className={`font-medium ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>Количество:</span>
                <div className={`flex items-center gap-3 rounded-xl p-1 ${
                  theme === 'light' ? 'bg-gray-100' : 'bg-gray-800/80'
                }`}>
                  <button
                    type="button"
                    onClick={() => handleChangeQuantity(-1)}
                    disabled={displayQuantity <= 1}
                    className={`w-10 h-10 rounded-lg text-xl font-bold disabled:opacity-30 transition-all duration-200 flex items-center justify-center ${
                      theme === 'light' 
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
                    className="w-10 h-10 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xl font-bold transition-all duration-200 flex items-center justify-center shadow-lg shadow-red-500/30"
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
        <div className={`rounded-2xl p-4 transition-colors duration-300 ${
          theme === 'light' 
            ? 'bg-white shadow-lg border border-gray-200' 
            : 'premium-card'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
            <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Способ получения</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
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
                <div className="absolute top-2 right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-md">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              <div className={`w-12 h-12 rounded-xl mb-2 flex items-center justify-center ${
                deliveryType === "pickup" ? "bg-red-500/30" : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
              }`}>
                <svg className={`w-6 h-6 ${deliveryType === "pickup" ? "text-red-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <span className={`font-semibold ${deliveryType === "pickup" ? (theme === 'light' ? 'text-gray-900' : 'text-white') : ''}`}>Самовывоз</span>
              <span className="text-xs text-green-500 mt-1 font-medium">Бесплатно</span>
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
                <div className="absolute top-2 right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-md">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              <div className={`w-12 h-12 rounded-xl mb-2 flex items-center justify-center ${
                deliveryType === "delivery" ? "bg-red-500/30" : theme === 'light' ? "bg-gray-200" : "bg-gray-700/50"
              }`}>
                <svg className={`w-6 h-6 ${deliveryType === "delivery" ? "text-red-500" : theme === 'light' ? "text-gray-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              </div>
              <span className={`font-semibold ${deliveryType === "delivery" ? (theme === 'light' ? 'text-gray-900' : 'text-white') : ''}`}>Доставка</span>
              <span className="text-xs text-amber-500 mt-1 font-medium">15 000 сум</span>
            </button>
          </div>
        </div>

        {/* Самовывоз - выбор пункта */}
        {deliveryType === "pickup" && (
          <div className={`rounded-2xl p-4 transition-colors duration-300 ${
            theme === 'light' 
              ? 'bg-white shadow-lg border border-gray-200' 
              : 'premium-card'
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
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
                    <div className="absolute top-3 right-3 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-md">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  <div className={`font-bold flex items-center pr-8 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    <div className={`w-8 h-8 rounded-lg mr-3 flex items-center justify-center ${
                      selectedPickupId === point.id 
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
          <div className={`rounded-2xl p-4 transition-colors duration-300 ${
            theme === 'light' 
              ? 'bg-white shadow-lg border border-gray-200' 
              : 'premium-card'
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Адрес доставки</h3>
            </div>
            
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
                placeholder="Введите адрес..."
                className={`w-full border-2 rounded-xl pl-11 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all ${
                  theme === 'light'
                    ? 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    : 'bg-gray-800/60 border-gray-700 text-white placeholder-gray-500'
                }`}
              />
              {suggestions.length > 0 && (
                <div className={`absolute z-50 w-full border-2 rounded-xl mt-2 shadow-2xl max-h-48 overflow-y-auto scrollbar-hide ${
                  theme === 'light'
                    ? 'bg-white border-gray-200'
                    : 'bg-gray-800 border-gray-700'
                }`}>
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSuggestion(s)}
                      className={`w-full text-left px-4 py-3 text-sm transition-colors first:rounded-t-xl last:rounded-b-xl flex items-center gap-2 ${
                        theme === 'light'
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
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-500 border-t-transparent mr-2"></div>
                  Идёт поиск…
                </div>
              )}
            </div>

            {/* Карта */}
            <div className={`border-2 rounded-xl overflow-hidden mb-3 shadow-lg ${
              theme === 'light' ? 'border-gray-200' : 'border-gray-700'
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
              className={`w-full flex items-center justify-center gap-2 border-2 rounded-xl px-4 py-3.5 transition-all duration-200 shadow-md ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 border-gray-300 text-gray-700'
                  : 'bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 border-gray-600 text-white'
              }`}
            >
              {locLoading ? (
                <div className={`animate-spin rounded-full h-5 w-5 border-2 border-t-transparent ${
                  theme === 'light' ? 'border-gray-700' : 'border-white'
                }`}></div>
              ) : (
                <>
                  <div className="w-7 h-7 rounded-lg bg-blue-500/30 flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <span className="font-medium">Определить моё местоположение</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Предупреждение */}
        {errorMessage && (
          <div className={`rounded-2xl p-4 flex items-center gap-3 animate-pulse ${
            theme === 'light' 
              ? 'bg-red-50 border border-red-200' 
              : 'bg-red-900/30 border border-red-500/30'
          }`}>
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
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
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                theme === 'light' 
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

        {/* Итого */}
        <div className={`rounded-2xl p-4 transition-colors duration-300 ${
          theme === 'light' 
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
                  <span>Товары ({cartItems.length} шт.)</span>
                </div>
                <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{itemPrice.toLocaleString("ru-RU")} сум</span>
              </div>
            ) : (
              <div className={`flex justify-between items-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                <div className="flex items-center gap-2">
                  <svg className={`w-5 h-5 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <span>{displayProduct.name} × {displayQuantity}</span>
                </div>
                <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{itemPrice.toLocaleString("ru-RU")} сум</span>
              </div>
            )}
            <div className={`flex justify-between items-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
              <div className="flex items-center gap-2">
                <svg className={`w-5 h-5 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
                <span>Доставка</span>
              </div>
              <span className={`font-semibold ${deliveryCost === 0 ? 'text-green-500' : theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                {deliveryCost > 0 ? `${deliveryCost.toLocaleString("ru-RU")} сум` : "Бесплатно"}
              </span>
            </div>
            
            {/* Итого выделено */}
            <div className={`flex justify-between items-center pt-3 mt-1 border-t ${
              theme === 'light' ? 'border-gray-200' : 'border-gray-700/50'
            }`}>
              <span className={`font-semibold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Итого:</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold bg-gradient-to-r from-red-500 to-amber-500 text-transparent bg-clip-text">
                  {totalPrice.toLocaleString("ru-RU")}
                </span>
                <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>сум</span>
              </div>
            </div>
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
            <div className="flex items-center justify-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              <span>Оформление...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Оформить заказ • {totalPrice.toLocaleString("ru-RU")} сум</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}