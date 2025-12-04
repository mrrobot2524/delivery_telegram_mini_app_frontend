// src/components/PickupPointModal.jsx
import React, { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";

const PICKUP_POINTS = [
  {
    id: 1,
    title: "Kyoto Sushi",
    address: "Джизак, ул. Орзу Махмудов, 11",
    lat: 40.1288875,
    lng: 67.8244219,
  },
  // сюда потом можно добавить ещё точки
];

export default function PickupPointModal({ isOpen, onConfirm, onClose }) {
  const { theme } = useTheme();
  const [selectedId, setSelectedId] = useState(null);

  if (!isOpen) return null;

  const selectedPoint = PICKUP_POINTS.find((p) => p.id === selectedId) || null;

  return (
    <div className="z-50 fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-sm">
      <div className={`shadow-2xl px-5 pt-5 pb-6 rounded-3xl w-[94%] max-w-md ${
        theme === 'light'
          ? 'bg-white'
          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
      }`}>
        {/* Заголовок */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${
              theme === 'light'
                ? 'bg-gradient-to-br from-green-100 to-green-50'
                : 'bg-gradient-to-br from-green-500/20 to-green-600/10'
            }`}>
              <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className={`font-bold text-lg ${
              theme === 'light' ? 'text-gray-900' : 'text-white'
            }`}>
              Пункт самовывоза
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              theme === 'light'
                ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Список пунктов выдачи */}
        <div className="space-y-3">
          {PICKUP_POINTS.map((point) => {
            const active = point.id === selectedId;
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => setSelectedId(point.id)}
                className={`w-full rounded-2xl px-4 py-4 text-left transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30'
                    : theme === 'light'
                      ? 'bg-gray-50 border-2 border-gray-200 hover:border-red-300 hover:bg-red-50'
                      : 'bg-gray-800/50 border border-gray-700 hover:border-red-500/50 hover:bg-gray-800'
                }`}
              >
                <div className={`font-semibold flex items-center ${
                  active ? 'text-white' : theme === 'light' ? 'text-gray-900' : 'text-white'
                }`}>
                  <div className={`p-2 rounded-xl mr-3 ${
                    active
                      ? 'bg-white/20'
                      : theme === 'light' ? 'bg-white' : 'bg-gray-700/50'
                  }`}>
                    <svg className={`w-5 h-5 ${
                      active ? 'text-white' : 'text-green-500'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  {point.title}
                  {active && (
                    <svg className="w-5 h-5 ml-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div className={`mt-2 text-sm flex items-center pl-12 ${
                  active ? 'text-white/70' : theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                  <svg className={`w-4 h-4 mr-2 flex-shrink-0 ${
                    active ? 'text-white/60' : theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {point.address}
                </div>
              </button>
            );
          })}
        </div>

        {/* Кнопка подтвердить */}
        <button
          type="button"
          disabled={!selectedPoint}
          onClick={() =>
            selectedPoint &&
            onConfirm({
              address: selectedPoint.address,
              coords: { lat: selectedPoint.lat, lng: selectedPoint.lng },
            })
          }
          className={
            "mt-5 w-full rounded-2xl px-4 py-4 text-base font-bold transition-all duration-200 " +
            (selectedPoint
              ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg shadow-red-500/30"
              : theme === 'light'
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-800 text-gray-500 cursor-not-allowed")
          }
        >
          {selectedPoint ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Подтвердить выбор
            </span>
          ) : (
            "Выберите пункт самовывоза"
          )}
        </button>
      </div>
    </div>
  );
}
