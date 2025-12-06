import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Не переподписываться при потере фокуса (для тестирования)
      refetchOnWindowFocus: false,
      // Не переподписываться при переподключении
      refetchOnReconnect: false,
      // Настройки по умолчанию переопределяются в хуках
    },
    mutations: {
      // Повторить 1 раз при ошибке
      retry: 1,
    },
  },
});
