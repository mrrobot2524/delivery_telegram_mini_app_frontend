const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, '');

// Helper функция для получения полного URL изображения
export function getMediaUrl(path) {
  if (!path) return null;
  // Если это уже полный URL - возвращаем как есть
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  // Добавляем базовый URL
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${normalizedPath}`;
}

export async function apiFetch(path, options = {}) {
  // Убедимся что path начинается с /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_URL}${normalizedPath}`;
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // Приоритет: явно переданный initData > window.Telegram.WebApp.initData
  // Если initData явно передан (даже если пустая строка), используем его
  // Если не передан (undefined/null), берем из window.Telegram
  const initData = options.initData !== undefined && options.initData !== null
    ? options.initData
    : (window.Telegram?.WebApp?.initData || null);

  if (initData) {
    headers["X-Telegram-Init-Data"] = initData;
  } else {
    // Если нет initData, проверяем гостевой ID
    const guestId = localStorage.getItem('guest_id');
    if (guestId) {
      headers["X-Guest-ID"] = guestId;
    }
  }

  const res = await fetch(url, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }

  return res.json();
}

export async function fetchUserNotifications(telegramId, initData) {
  const params = new URLSearchParams();
  if (telegramId) {
    params.append('telegram_id', telegramId);
  }
  return apiFetch(`/api/content/user-notifications/?${params.toString()}`, { initData });
}