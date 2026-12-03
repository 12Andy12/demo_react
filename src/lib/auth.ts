import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clearAvatarCache } from './avatar';
import { apiFetch } from './queryClient';

interface AuthCredentials {
  username: string;
  password: string;
}

interface RegisterCredentials extends AuthCredentials {
  email?: string;
}

export interface UserResponse {
  id: string;
  login: string;
  email: string | null;
  verification: boolean;
}

export type AuthMode = "login" | "register";

// Вспомогательная функция для формирования form-urlencoded
const toFormUrlEncoded = (data: AuthCredentials & { email?: string }) => {
  const formData = new URLSearchParams();
  formData.append('username', data.username);
  formData.append('password', data.password);
  if (data.email) {
    formData.append('email', data.email);
  }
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
    onSuccess: async () => {
      // Кука уже от нового пользователя, а аватар в кеше ещё от предыдущего.
      await clearAvatarCache(queryClient);
      await queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// 3. Регистрация (Create)
export const useRegister = () => {
  return useMutation({
    mutationFn: (credentials: RegisterCredentials) =>
      apiFetch<UserResponse>('/user/create', {
        method: 'POST',
        body: toFormUrlEncoded(credentials),
      }),
  });
};

export const useVerifyEmail = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiFetch<UserResponse>('/user/verify', { method: 'POST' }),
    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user);
    },
  });
};

export const useUpdateEmail = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (email: string) =>
      apiFetch<UserResponse>('/user/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() || null }),
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user);
    },
  });
};

// 4. Выход (Logout)
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiFetch('/user/logout', { method: 'POST' }),
    onSuccess: async () => {
      queryClient.setQueryData(['user'], null);
      await clearAvatarCache(queryClient);
    },
  });
};
