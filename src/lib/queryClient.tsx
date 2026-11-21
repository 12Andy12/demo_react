import { QueryClient } from '@tanstack/react-query';

/**
 * QueryClient с оптимальными настройками для production
 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Время жизни кэша - 5 минут
            staleTime: 5 * 60 * 1000,
            // Время хранения в кэше после unmount - 10 минут
            gcTime: 10 * 60 * 1000,
            // Повторные попытки при ошибке
            retry: (failureCount, error) => {
                // Не повторять для 4xx ошибок (кроме 408 Request Timeout)
                // if (error && typeof error === 'object' && 'response' in error) {
                //     const status = (error as { response?: { status?: number } }).response?.status;
                //     if (status && status >= 400 && status < 500 && status !== 408) {
                //         return false;
                //     }
                // }
                return failureCount < 3;
            },
            // Повторная загрузка при фокусе окна
            refetchOnWindowFocus: false,
            // Не загружать при mount если данные свежие
            refetchOnMount: true,
        },
        mutations: {
            // Обработка ошибок мутаций
            onError: (error) => {
                // toast.error(getErrorMessage(error)); TODO: add toast error / разобраться что это
                console.error(error);
            },
        },
    },
});

const BASE_URL = 'http://localhost:8000/api/v1';
export class ApiError extends Error {
    status: number;
    detail: string;

    constructor(status: number, detail: string) {
        super(detail); // Это запишет текст в стандартное свойство error.message
        this.status = status;
        this.detail = detail;
        this.name = 'ApiError';
    }
}

async function apiRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        credentials: 'include', // Обязательно для работы с куками
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // Выбрасываем объект с кодом статуса и сообщением от FastAPI
        throw new ApiError(response.status, readErrorDetail(errorData, 'Ошибка запроса'));
    }

    return response;
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await apiRequest(endpoint, options);

    // DELETE /user/avatar отвечает 204 без тела
    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}

export async function apiFetchBlob(endpoint: string, options: RequestInit = {}): Promise<Blob> {
    const response = await apiRequest(endpoint, options);
    return response.blob();
}

function readErrorDetail(data: unknown, fallback: string): string {
    if (!data || typeof data !== 'object' || !('detail' in data)) {
        return fallback;
    }
    const detail = data.detail;
    if (typeof detail === 'string' && detail) {
        return detail;
    }
    if (Array.isArray(detail)) {
        const messages = detail.flatMap((item) => {
            if (typeof item === 'string' && item) return [item];
            if (item && typeof item === 'object' && 'msg' in item && typeof item.msg === 'string' && item.msg) {
                return [item.msg];
            }
            return [];
        });
        if (messages.length > 0) {
            return messages.join('. ');
        }
    }
    return fallback;
}