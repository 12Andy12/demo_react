import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './queryClient';

interface AuthCredentials {
  username: string;
  password: string;
}

export interface UserResponse {
  id: number;
  login: string;
}

export type AuthMode = "login" | "register";

// Вспомогательная функция для формирования form-urlencoded
const toFormUrlEncoded = (data: AuthCredentials) => {
  const formData = new URLSearchParams();
  formData.append('username', data.username);
  formData.append('password', data.password);
  return formData;
};

// 1. Получение текущего пользователя
export const useUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => apiFetch<UserResponse>('/user/me'),
    retry: false, // Если вернулся 401, не пытаемся перезапросить
    staleTime: 5 * 60 * 1000, // Считаем данные свежими 5 минут
  });
};

// 2. Вход (Login)
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: AuthCredentials) =>
      apiFetch('/user/login', {
        method: 'POST',
        body: toFormUrlEncoded(credentials),
      }),
    onSuccess: () => {
      // Браузер сам сохранил куку. Просто обновляем данные юзера
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// 3. Регистрация (Create)
export const useRegister = () => {
  return useMutation({
    mutationFn: (credentials: AuthCredentials) =>
      apiFetch<UserResponse>('/user/create', {
        method: 'POST',
        body: toFormUrlEncoded(credentials),
      }),
  });
};

// 4. Выход (Logout)
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiFetch('/user/logout', { method: 'POST' }),
    onSuccess: () => {
      // Очищаем кэш пользователя мгновенно
      queryClient.setQueryData(['user'], null);
    },
  });
};
