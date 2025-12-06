import { useMemo, useEffect } from "react";

export function useTelegram() {
  const tg = useMemo(
    () => (typeof window !== "undefined" ? window.Telegram?.WebApp : undefined),
    []
  );

  useEffect(() => {
    if (tg) {
      // Разворачиваем приложение на весь экран
      tg.expand();

      // Отключаем вертикальные свайпы для закрытия
      tg.disableVerticalSwipes();

      // Включаем подтверждение при закрытии
      tg.enableClosingConfirmation();

      console.log("Telegram WebApp expanded and swipes disabled");
    }
  }, [tg]);

  return { tg };
}
