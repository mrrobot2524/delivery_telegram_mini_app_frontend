import { useMemo } from "react";

export function useTelegram() {
  const tg = useMemo(
    () => (typeof window !== "undefined" ? window.Telegram?.WebApp : undefined),
    []
  );

  return { tg };
}
