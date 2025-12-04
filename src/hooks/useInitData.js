import { useEffect, useState } from "react";

export function useInitData() {
  const [initData, setInitData] = useState(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    console.log("TG WebApp:", tg);
    if (!tg) return;

    tg.ready();
    console.log("initData:", tg.initData);
    setInitData(tg.initData || null);
  }, []);

  return initData;
}
