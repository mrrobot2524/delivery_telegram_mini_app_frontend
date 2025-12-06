import { useEffect, useState } from "react";

export function useInitData() {
  const [initData, setInitData] = useState(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    console.log("TG WebApp:", tg);

    if (!tg) {
      // Fallback для локальной разработки
      console.warn("Telegram WebApp not found. Using development mode.");
      // Используем пустую строку, чтобы backend мог определить dev режим
      // или можно использовать mock данные для тестирования
      setInitData("dev_mode");
      return;
    }

    // Настраиваем Telegram WebApp
    tg.ready();
    tg.expand(); // Разворачиваем на весь экран
    
    // disableVerticalSwipes и enableClosingConfirmation не поддерживаются в Telegram 6.0
    // Пропускаем с проверкой версии
    if (typeof tg.disableVerticalSwipes === 'function') {
      try {
        tg.disableVerticalSwipes();
      } catch (e) {
        console.debug('disableVerticalSwipes not supported:', e.message);
      }
    }
    
    if (typeof tg.enableClosingConfirmation === 'function') {
      try {
        tg.enableClosingConfirmation();
      } catch (e) {
        console.debug('enableClosingConfirmation not supported:', e.message);
      }
    }

    console.log("initData:", tg.initData);
    setInitData(tg.initData || "dev_mode");
  }, []);

  return initData;
}
