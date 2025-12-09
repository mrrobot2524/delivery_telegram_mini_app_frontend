import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { startTransition } from "react";
import { getMediaUrl } from "../api/client";
import OrderItemCard from "./OrderItemCard";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
// Fix for Leaflet icons in Webpack/Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons
const restaurantIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const clientIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const RESTAURANT_POS = [40.1288875, 67.8244219];

export default function CartDetails({
  cart,
  loadingCart,
  deliveryType,
  addressText,
  activeOrders = [],
  onOpenAddressModal,
  onOpenPickupModal,
  onChangeItemQuantity,
  onChangeDeliveryType,
  onCancelProduct,
  onCancelOrder,
  onCancelItem,
  onCheckout,
  initData,
}) {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const hasCart = cart && cart.items && cart.items.length > 0;
  const hasActiveOrders = activeOrders && activeOrders.length > 0;

  if (loadingCart) {
    return (
      <div className={`flex flex-col justify-center items-center py-16 mx-4 rounded-3xl ${theme === 'light'
        ? 'bg-white shadow-lg shadow-gray-200/50'
        : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
        }`}>
        <div className="relative">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-500/30 border-t-red-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
        </div>
        <p className={`mt-4 text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>{t('cart.loading')}</p>
      </div>
    );
  }

  if (!hasCart && !hasActiveOrders) {
    return (
      <div className={`text-center py-16 px-6 mx-4 rounded-3xl ${theme === 'light'
        ? 'bg-white shadow-lg shadow-gray-200/50'
        : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
        }`}>
        <div className={`w-20 h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center ${theme === 'light' ? 'bg-gray-100' : 'bg-gray-700/50'
          }`}>
          <svg className={`w-10 h-10 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'
            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h3 className={`text-lg font-bold mb-2 ${theme === 'light' ? 'text-gray-800' : 'text-white'
          }`}>
          {t('cart.empty')}
        </h3>
        <p className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
          {t('cart.emptyDescription')}
        </p>
      </div>
    );
  }

  const itemsTotal = hasCart
    ? cart.items.reduce((sum, item) => sum + item.quantity * item.price, 0)  // ← Используем item.price (цена со скидкой)
    : 0;
  const deliveryCost = deliveryType === "delivery" ? 15000 : 0;
  const totalWithDelivery = itemsTotal + deliveryCost;

  return (
    <div className="space-y-4 px-4 pt-4">
      {/* Активные заказы */}
      {hasActiveOrders && (
        <div className={`rounded-3xl p-5 ${theme === 'light'
          ? 'bg-white shadow-lg shadow-gray-200/50'
          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          }`}>
          <h2 className={`font-bold mb-4 flex items-center ${theme === 'light' ? 'text-gray-900' : 'text-white'
            }`}>
            <div className={`p-2.5 rounded-xl mr-3 ${theme === 'light' ? 'bg-orange-100' : 'bg-orange-500/20'
              }`}>
              <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            {t('orders.active')}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${theme === 'light' ? 'bg-orange-100 text-orange-600' : 'bg-orange-500/20 text-orange-400'
              }`}>{activeOrders.length}</span>
          </h2>
          {activeOrders.map((order) => (
            <div key={order.id} className={`mb-4 last:mb-0 p-4 rounded-2xl ${theme === 'light'
              ? 'bg-gray-50 border border-gray-200'
              : 'bg-gray-800/50 border border-gray-700/50'
              }`}>
              <div className="flex justify-between items-center mb-3">
                <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                  {t('orders.orderNumber')} #{order.id}
                </span>
                <span className={
                  "text-xs px-3 py-1.5 rounded-full font-medium " +
                  (order.status === 'pending'
                    ? theme === 'light'
                      ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                      : "bg-yellow-900/30 text-yellow-400 border border-yellow-800"
                    : order.status === 'delivering'
                      ? theme === 'light'
                        ? "bg-blue-100 text-blue-700 border border-blue-200"
                        : "bg-blue-900/30 text-blue-400 border border-blue-800"
                      : theme === 'light'
                        ? "bg-green-100 text-green-700 border border-green-200"
                        : "bg-green-900/30 text-green-400 border border-green-800")
                }>
                  {order.status === 'pending' ? t('orders.status.pending') : order.status === 'delivering' ? t('orders.status.delivering') : order.status}
                </span>
              </div>

              {/* Время ожидания */}
              {order.estimated_time && (
                <div className={`mb-3 p-3 rounded-xl flex items-center gap-3 ${theme === 'light' ? 'bg-blue-50 border border-blue-200 text-blue-800'
                  : 'bg-blue-900/20 border border-blue-800/50 text-blue-300'
                  }`}>
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-bold text-sm">
                    {t('orders.estimatedTime')} {order.estimated_time}
                  </span>
                </div>
              )}

              {/* Карта маршрута */}
              {order.latitude && order.longitude && (
                <div className="mb-3 h-48 w-full rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 relative z-0">
                  <MapContainer
                    center={[
                      (RESTAURANT_POS[0] + order.latitude) / 2,
                      (RESTAURANT_POS[1] + order.longitude) / 2
                    ]}
                    zoom={13}
                    className="h-full w-full"
                    scrollWheelZoom={false}
                    dragging={true}
                    attributionControl={false}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={RESTAURANT_POS} icon={restaurantIcon}>
                      <Popup>{t('orders.restaurant')} (KY Sushi)</Popup>
                    </Marker>
                    <Marker position={[order.latitude, order.longitude]} icon={clientIcon}>
                      <Popup>{t('orders.client')}</Popup>
                    </Marker>
                    <Polyline
                      positions={[RESTAURANT_POS, [order.latitude, order.longitude]]}
                      color="#6610f2"
                      weight={4}
                      opacity={0.7}
                      dashArray="10, 10"
                    />
                  </MapContainer>
                </div>
              )}

              {/* Ссылки на карты */}
              {order.latitude && order.longitude && (
                <div className="flex gap-2 mb-3">
                  <a
                    href={`https://yandex.ru/maps/?rtext=${RESTAURANT_POS[0]},${RESTAURANT_POS[1]}~${order.latitude},${order.longitude}&rtt=auto`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 text-center py-2 rounded-xl text-xs font-medium transition-colors ${theme === 'light'
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                      }`}
                  >
                    {t('orders.openInYandex')}
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${RESTAURANT_POS[0]},${RESTAURANT_POS[1]}&destination=${order.latitude},${order.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 text-center py-2 rounded-xl text-xs font-medium transition-colors ${theme === 'light'
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                      }`}
                  >
                    {t('orders.openInGoogle')}
                  </a>
                </div>
              )}

              {/* Информация о доставке */}
              <div className={`mb-3 p-3 rounded-xl ${theme === 'light' ? 'bg-white border border-gray-200' : 'bg-gray-700/30'
                }`}>
                <div className={`flex items-center text-sm mb-1 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                  {order.delivery_type === 'delivery' ? (
                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  )}
                  <span className="font-medium">
                    {order.delivery_type === 'delivery' ? t('checkout.delivery') : t('checkout.pickup')}
                  </span>
                </div>
                {order.address_text && (
                  <div className={`text-sm ml-6 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {order.address_text}
                  </div>
                )}
              </div>

              {/* Товары в заказе */}
              {order.items && order.items.length > 0 && (
                <div className="mb-3">
                  {order.items.map((item) => (
                    <OrderItemCard
                      key={item.id}
                      item={item}
                      orderStatus={order.status}
                      initData={initData}
                      onCancelRequest={() => onCancelProduct(item.id)}
                    />
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <span className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  {order.total_price?.toLocaleString('ru-RU')} сум
                </span>
                {order.status !== 'done' && order.status !== 'canceled' && onCancelOrder && (
                  <button
                    onClick={() => onCancelOrder(order)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${theme === 'light'
                      ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                      : 'bg-red-900/30 text-red-400 border border-red-800 hover:bg-red-900/50'
                      }`}
                  >
                    {t('orders.cancelOrder')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Корзина - товары */}
      {hasCart && (
        <div className={`rounded-3xl p-5 ${theme === 'light'
          ? 'bg-white shadow-lg shadow-gray-200/50'
          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
          }`}>
          <h2 className={`font-bold mb-4 flex items-center ${theme === 'light' ? 'text-gray-900' : 'text-white'
            }`}>
            <div className={`p-2.5 rounded-xl mr-3 ${theme === 'light' ? 'bg-red-100' : 'bg-red-500/20'
              }`}>
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            {t('cart.itemsInCart')}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${theme === 'light' ? 'bg-red-100 text-red-600' : 'bg-red-500/20 text-red-400'
              }`}>{cart.items.length}</span>
          </h2>

          <div className="space-y-3">
            {cart.items.map((item) => (
              <div key={item.id} className={`flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 ${theme === 'light'
                ? 'bg-gray-50 hover:bg-gray-100'
                : 'bg-gray-800/50 hover:bg-gray-800'
                }`}>
                {item.product.image && (
                  <img
                    src={getMediaUrl(item.product.image)}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded-xl shadow-md"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium text-sm truncate ${theme === 'light' ? 'text-gray-900' : 'text-white'
                    }`}>
                    {item.product.name}
                  </h4>
                  <div className="text-red-500 font-bold text-sm mt-0.5">
                    {(item.price * item.quantity).toLocaleString("ru-RU")} сум
                  </div>
                </div>

                {/* Управление количеством */}
                <div className={`flex items-center rounded-xl overflow-hidden ${theme === 'light'
                  ? 'bg-white border border-gray-200 shadow-sm'
                  : 'bg-gray-700/80 border border-gray-600'
                  }`}>
                  <button
                    onClick={() => onChangeItemQuantity(item.id, 'dec')}
                    className={`w-9 h-9 flex items-center justify-center transition-colors ${theme === 'light'
                      ? 'hover:bg-gray-100 text-gray-600 active:bg-gray-200'
                      : 'hover:bg-gray-600 text-gray-300 active:bg-gray-500'
                      }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </button>
                  <span className={`w-8 text-center font-bold text-sm ${theme === 'light' ? 'text-gray-900' : 'text-white'
                    }`}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onChangeItemQuantity(item.id, 'inc')}
                    className={`w-9 h-9 flex items-center justify-center transition-colors ${theme === 'light'
                      ? 'hover:bg-gray-100 text-gray-600 active:bg-gray-200'
                      : 'hover:bg-gray-600 text-gray-300 active:bg-gray-500'
                      }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>

                {/* Кнопка удаления */}
                {onCancelItem && (
                  <button
                    onClick={() => onCancelItem(item.id)}
                    className={`p-2.5 rounded-xl transition-all duration-200 ${theme === 'light'
                      ? 'hover:bg-red-50 text-gray-400 hover:text-red-500'
                      : 'hover:bg-red-900/30 text-gray-500 hover:text-red-400'
                      }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Итого */}
          <div className={`mt-5 pt-4 border-t ${theme === 'light' ? 'border-gray-200' : 'border-gray-700'
            }`}>
            <div className="flex justify-between items-center">
              <div>
                <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                  }`}>{t('cart.total')}</span>
                <span className={`ml-1 text-xs ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                  }`}>({cart.items.length} {t('cart.items')})</span>
              </div>
              <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-600">
                {itemsTotal.toLocaleString('ru-RU')} сум
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}