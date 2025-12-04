// src/components/CartDetailsFixed.jsx
import React from "react";
import { getMediaUrl } from "../api/client";

export default function CartDetailsFixed({
  cart,
  loadingCart,
  deliveryType,
  addressText,
  activeOrders,
  onOpenAddressModal,
  onOpenPickupModal,
  onChangeItemQuantity,
  onChangeDeliveryType,
  onCancelProduct,
  onCancelOrder,
  onCheckout,
}) {
  // Используем массив всех заказов
  const allOrders = Array.isArray(activeOrders) ? activeOrders : [];
  
  // Debug logging
  console.log("CartDetails props:", { 
    cart, 
    activeOrders: allOrders, 
    loadingCart,
  });

  if (loadingCart) {
    return (
      <div className="mx-auto px-3 pt-4 max-w-md text-slate-500">
        Загрузка корзины...
      </div>
    );
  }

  // Определяем, что отображать - корзину или активные заказы
  const showCart = cart && cart.items && cart.items.length > 0;
  const showActiveOrders = allOrders && allOrders.length > 0;
  
  console.log("Show states:", { showCart, showActiveOrders, cartItems: cart?.items, allOrders });

  // Если нет ни корзины, ни активных заказов
  if (!showCart && !showActiveOrders) {
    return (
      <div className="mx-auto px-3 pt-4 max-w-md text-slate-500">
        Корзина пуста.
      </div>
    );
  }

  const statusTextMap = {
    new: "Новый",
    preparing: "Готовится",
    delivering: "Доставляется",
    done: "Завершён",
    cancelled: "Отменён",
    cart: "В корзине",
  };

  return (
    <div className="mx-auto px-3 pt-4 pb-6 max-w-md">
      {/* Все активные заказы показываем всегда, если они есть */}
      {showActiveOrders && allOrders.map((order) => (
        <div key={order.id} className="bg-[#F4F6FF] mb-4 p-3 rounded-2xl">
          <div className="mb-1 font-semibold text-[#1F2937] text-[12px]">
            Заказ №{order.id}
          </div>
          <div className="text-[12px] text-slate-600">
            Статус:{" "}
            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-[10px] font-medium ml-1">
              {statusTextMap[order.status] || order.status}
            </span>
          </div>
          {order.ready_time && (
            <div className="mt-1 text-[12px] text-slate-600">
              Время готовности:{" "}
              <span className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded-full text-[10px] font-medium ml-1">
                {order.ready_time}
              </span>
            </div>
          )}
          {order.delivery_type === "pickup" && (
            <div className="mt-1 text-[12px] text-slate-600">
              Забрать по адресу:{" "}
              <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-[10px] font-medium ml-1">
                {order.address_text}
              </span>
            </div>
          )}
          {order.delivery_type === "delivery" && (
            <div className="mt-1 text-[12px] text-slate-600">
              Доставка по адресу:{" "}
              <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-[10px] font-medium ml-1">
                {order.address_text}
              </span>
            </div>
          )}
          {order.status !== 'done' && order.status !== 'cancelled' && (
            <button
              type="button"
              onClick={() => onCancelOrder(order)}
              className="mt-3 w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Отменить заказ
            </button>
          )}
          
          {/* Товары в заказе */}
          <div className="mt-3">
            <h3 className="font-medium text-[13px] text-slate-700 mb-2">Товары в заказе:</h3>
            <ul className="space-y-2">
              {order.items && order.items.map((item) => {
                const product = item?.product || item;
                const quantity = item?.quantity || 1;
                const totalPrice = item?.total_price || item?.price || product?.price || 0;
                
                return (
                  <li key={item?.id || product?.id} className="flex items-center bg-white px-2 py-1 border border-slate-200 rounded-lg">
                    {product && product.image && (
                      <img
                        src={getMediaUrl(product.image)}
                        alt={product.name}
                        className="mr-2 rounded-md w-8 h-8 object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <div className="font-medium text-[12px] text-slate-900">
                        {product?.name || 'Неизвестный товар'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {quantity} × {(product?.price || 0).toLocaleString("ru-RU")} сум
                      </div>
                    </div>
                    <div className="font-medium text-[12px] text-slate-900">
                      {totalPrice.toLocaleString("ru-RU")} сум
                    </div>
                    {order.status !== 'done' && order.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => onCancelProduct(item?.id)}
                        className="ml-2 px-1 py-0.5 border border-red-500 rounded text-[10px] text-red-500"
                      >
                        Отказ
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-2 pt-2 border-t border-slate-200">
              <div className="flex justify-between text-[13px] font-medium">
                <span>Итого:</span>
                <span>{(order.total_price || 0).toLocaleString("ru-RU")} сум</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      <h1 className="mb-3 font-semibold text-[22px] text-slate-900">
        {showActiveOrders ? "Ваши заказы" : "Корзина"}
      </h1>

      {/* Товары из корзины */}
      {showCart && (
        <ul className="space-y-3">
          {cart.items.map((item) => {
            // Обработка разных форматов данных
            const product = item?.product || item;
            const quantity = item?.quantity || 1;
            const totalPrice = item?.total_price || item?.price || product?.price || 0;

            return (
              <li
                key={item?.id || product?.id}
                className="flex items-center bg-white px-3 py-2 border border-slate-200 rounded-2xl"
              >
                {product && product.image && (
                  <img
                    src={getMediaUrl(product.image)}
                    alt={product.name}
                    className="mr-3 rounded-lg w-14 h-14 object-cover"
                  />
                )}
                
                <div className="flex-1">
                  <div className="font-semibold text-[14px] text-slate-900">
                    {product?.name || 'Неизвестный товар'}
                  </div>
                  <div className="mt-1 text-[12px] text-slate-500">
                    <span className="font-medium">{(product?.price || 0).toLocaleString("ru-RU")} сум</span> × {quantity}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        console.log("Clicking dec for item:", item?.id);
                        onChangeItemQuantity(item?.id, "dec");
                      }}
                      className="flex justify-center items-center border border-red-500 rounded-[12px] w-8 h-8 text-red-500 text-lg"
                    >
                      −
                    </button>
                    <span className="w-6 text-[14px] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        console.log("Clicking inc for item:", item?.id);
                        onChangeItemQuantity(item?.id, "inc");
                      }}
                      className="flex justify-center items-center border border-green-500 rounded-[12px] w-8 h-8 text-green-500 text-lg"
                    >
                      +
                    </button>
                  </div>
                  <div className="font-bold text-[14px] text-slate-900">
                    {totalPrice.toLocaleString("ru-RU")} сум
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Выбор доставки - только если товары в корзине */}
      {showCart && (
        <div className="bg-white mt-4 p-3 border border-slate-200 rounded-2xl">
          <div className="flex justify-between items-center">
            <span className="text-[13px] text-slate-500">Тип заказа</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeDeliveryType("pickup")}
                className={
                  "rounded-full px-3 py-1 text-[12px] " +
                  (deliveryType === "pickup"
                    ? "bg-[#A2261D] text-white"
                    : "bg-slate-100 text-slate-700")
                }
              >
                Самовывоз
              </button>
              <button
                type="button"
                onClick={() => onChangeDeliveryType("delivery")}
                className={
                  "rounded-full px-3 py-1 text-[12px] " +
                  (deliveryType === "delivery"
                    ? "bg-[#A2261D] text-white"
                    : "bg-slate-100 text-slate-700")
                }
              >
                Доставка
              </button>
            </div>
          </div>

          <div className="space-y-2 mt-3">
            <div className="text-[12px] text-slate-500">
              {deliveryType === "delivery"
                ? "Адрес доставки"
                : "Пункт самовывоза"}
            </div>
            <div className="text-[13px] text-slate-900">
              {addressText || "Не выбран"}
            </div>

            {deliveryType === "delivery" ? (
              <button
                type="button"
                onClick={onOpenAddressModal}
                className="bg-slate-50 mt-1 px-3 py-2 border border-slate-300 rounded-[16px] w-full text-[13px] text-slate-900"
              >
                Выбрать адрес на карте
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenPickupModal}
                className="bg-slate-50 mt-1 px-3 py-2 border border-slate-300 rounded-[16px] w-full text-[13px] text-slate-900"
              >
                Выбрать пункт выдачи
              </button>
            )}
          </div>
        </div>
      )}

      {/* Суммы и кнопка */}
      {showCart ? (
        <div className="bg-white mt-4 p-3 rounded-2xl">
          <div className="flex justify-between items-center text-[15px] text-slate-900">
            <span>Сумма заказа:</span>
            <span className="font-bold text-[16px]">{(cart?.items_total_price || cart?.total_price || 0).toLocaleString("ru-RU")} сум</span>
          </div>
          <div className="flex justify-between items-center mt-1 text-[15px] text-slate-900">
            <span>Стоимость доставки:</span>
            <span className="font-bold text-[16px]">
              {(cart?.delivery_price > 0
                ? cart?.delivery_price
                : 0).toLocaleString("ru-RU")} сум
            </span>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            className="bg-[#2F80ED] mt-4 py-3 rounded-[18px] w-full font-semibold text-[16px] text-white text-center"
          >
            Оформить • {((cart?.items_total_price || cart?.total_price || 0) + (cart?.delivery_price || 0)).toLocaleString("ru-RU")} сум
          </button>
        </div>
      ) : null}
    </div>
  );
}