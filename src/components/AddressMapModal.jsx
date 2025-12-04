import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useTheme } from "../contexts/ThemeContext";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Центр по умолчанию: Узбекистан, область Джизак
const defaultCenter = { lat: 40.125, lng: 67.88 };

function ClickHandler({ onChangePosition }) {
  useMapEvents({
    click(e) {
      onChangePosition(e.latlng);
    },
  });
  return null;
}

// Плавное перемещение карты к новому центру
function MapRecenter({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom());
    }
  }, [center, map]);

  return null;
}

export default function AddressMapModal({
  isOpen,
  initialCoords,
  addressText,
  onAddressTextChange,
  onConfirm,
  onClose,
}) {
  const { theme } = useTheme();
  const [tempCoords, setTempCoords] = useState(null);
  const [searchQuery, setSearchQuery] = useState(addressText || "");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (initialCoords) {
      setTempCoords(initialCoords);
    }
  }, [initialCoords]);

  if (!isOpen) return null;

  const center = tempCoords || initialCoords || defaultCenter;

  // Поиск адреса с подсказками (Nominatim)
  async function handleSearchChange(value) {
    setSearchQuery(value);
    onAddressTextChange(value);

    if (value.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    try {
      setIsSearching(true);
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q", value + ", Uzbekistan");
      url.searchParams.set("format", "json");
      url.searchParams.set("addressdetails", "1");
      url.searchParams.set("limit", "5");

      const res = await fetch(url.toString(), {
        headers: {
          "Accept-Language": "ru",
        },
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
    onAddressTextChange(s.label);
    const coords = { lat: s.lat, lng: s.lon };
    setTempCoords(coords);
  }

  // Геолокация + обратный геокодинг
  function handleGeoLocate() {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };

        setTempCoords(coords);

        try {
          const url = new URL(
            "https://nominatim.openstreetmap.org/reverse"
          );
          url.searchParams.set("lat", coords.lat);
          url.searchParams.set("lon", coords.lng);
          url.searchParams.set("format", "json");
          url.searchParams.set("addressdetails", "1");

          const res = await fetch(url.toString(), {
            headers: { "Accept-Language": "ru" },
          });
          const data = await res.json();

          if (data?.display_name) {
            setSearchQuery(data.display_name);
            onAddressTextChange(data.display_name);
          }
        } catch (e) {
          console.error("reverse geocode error", e);
        }
      },
      (err) => {
        console.error("geolocation error", err);
      }
    );
  }

  return (
    <div className="z-50 fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-sm">
      <div className={`shadow-2xl rounded-3xl w-[94%] max-w-md relative overflow-visible ${
        theme === 'light'
          ? 'bg-white'
          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50'
      }`}>
        {/* Внутри карточки делаем скролл */}
        <div className="px-5 pt-5 pb-10 max-h-[85vh] overflow-y-auto overflow-x-visible relative scrollbar-hide">
          {/* Заголовок */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-2xl ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-blue-100 to-blue-50'
                  : 'bg-gradient-to-br from-blue-500/20 to-blue-600/10'
              }`}>
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className={`font-bold text-lg ${
                theme === 'light' ? 'text-gray-900' : 'text-white'
              }`}>
                Адрес доставки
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

          <div className="space-y-4">
            {/* Поиск + подсказки поверх карты */}
            <div className="relative" style={{ zIndex: 9999 }}>
              <div className={`flex items-center px-4 py-3.5 rounded-2xl ${
                theme === 'light'
                  ? 'bg-gray-50 border-2 border-gray-200 focus-within:border-blue-400'
                  : 'bg-gray-800/80 border border-gray-700 focus-within:border-blue-500'
              }`}>
                <svg className={`w-5 h-5 mr-3 flex-shrink-0 ${
                  theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={(e) => {
                    setTimeout(() => {
                      e.target.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                    }, 300);
                  }}
                  className={`bg-transparent outline-none w-full ${
                    theme === 'light' 
                      ? 'text-gray-900 placeholder:text-gray-400' 
                      : 'text-white placeholder:text-gray-500'
                  }`}
                  placeholder="Введите адрес доставки"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      onAddressTextChange("");
                      setSuggestions([]);
                      setTempCoords(null);
                    }}
                    className={`ml-2 p-1 rounded-lg transition-colors ${
                      theme === 'light' 
                        ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-200' 
                        : 'text-gray-400 hover:text-white hover:bg-gray-700'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {suggestions.length > 0 && (
                <div 
                  className={`absolute left-0 right-0 mt-2 py-2 rounded-2xl shadow-2xl max-h-60 overflow-y-auto scrollbar-hide ${
                    theme === 'light'
                      ? 'bg-white border border-gray-200'
                      : 'bg-gray-800 border border-gray-700'
                  }`}
                  style={{ zIndex: 99999 }}
                >
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSuggestion(s)}
                      className={`px-4 py-3 w-full text-sm text-left transition-colors flex items-start gap-3 ${
                        theme === 'light'
                          ? 'text-gray-700 hover:bg-gray-50'
                          : 'text-white hover:bg-gray-700'
                      }`}
                    >
                      <svg className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                      }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <span className="line-clamp-2">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {isSearching && (
                <div className={`mt-2 text-xs flex items-center ${
                  theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                  <div className="animate-spin rounded-full h-3 w-3 border-2 border-red-500/30 border-t-red-500 mr-2"></div>
                  Идёт поиск…
                </div>
              )}
            </div>

            {/* Карта */}
            <div className={`mt-2 rounded-2xl overflow-hidden shadow-lg ${
              theme === 'light' ? 'border border-gray-200' : 'border border-gray-700'
            }`} style={{ position: 'relative', zIndex: 1 }}>
              <MapContainer
                center={center}
                zoom={14}
                scrollWheelZoom={false}
                style={{ height: 280, width: "100%" }}
              >
                <TileLayer
                  attribution=""
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapRecenter center={center} />
                <ClickHandler onChangePosition={setTempCoords} />
                {tempCoords && (
                  <Marker position={tempCoords} icon={markerIcon} />
                )}
              </MapContainer>
            </div>

            {/* Определить моё местоположение */}
            <button
              type="button"
              onClick={handleGeoLocate}
              className={`flex justify-center items-center gap-2 mt-2 px-4 py-3.5 rounded-2xl w-full font-medium transition-all duration-200 ${
                theme === 'light'
                  ? 'bg-gray-50 border-2 border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-gray-300'
                  : 'bg-gray-800/80 border border-gray-700 text-white hover:bg-gray-700'
              }`}
            >
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Определить моё местоположение
            </button>

            {/* Подтвердить адрес */}
            <button
              type="button"
              disabled={!tempCoords}
              onClick={() => tempCoords && onConfirm(tempCoords)}
              className={
                "w-full rounded-2xl px-4 py-4 text-base font-bold transition-all duration-200 " +
                (tempCoords
                  ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg shadow-red-500/30"
                  : theme === 'light'
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-800 text-gray-500 cursor-not-allowed")
              }
            >
              {tempCoords ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Подтвердить адрес
                </span>
              ) : (
                "Выберите точку на карте"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
