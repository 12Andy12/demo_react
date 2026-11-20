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

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        credentials: 'include', // Обязательно для работы с куками
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // Выбрасываем объект с кодом статуса и сообщением от FastAPI
        throw new ApiError(response.status, errorData.detail || 'Ошибка запроса');
    }

    return response.json();
}