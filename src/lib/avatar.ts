import { useState } from 'react';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import defaultAvatar from '@/assets/default_avatar.png';
import { db } from './db';
import { ApiError, apiFetch, apiFetchBlob } from './queryClient';

export const avatarQueryKey = ['avatar'] as const;
const cachedAvatarQueryKey = ['avatar-cached'] as const;
const avatarImageQueryKeyRoot = ['avatar-image'] as const;

type CachedAvatar = { url: string; src: string };

let memoryAvatar: CachedAvatar | null | undefined;
let avatarEpoch = 0;

function avatarImageQueryKey(url: string) {
    return ['avatar-image', url] as const;
}

const objectUrls = new Map<string, string>();

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_EXT = /\.(jpe?g|png|webp|gif)$/i;

export function validateAvatarFile(file: File): string | null {
    const typeOk = ALLOWED_TYPES.has(file.type) || ALLOWED_EXT.test(file.name);
    if (!typeOk) {
        return 'Допустимы только изображения JPEG, PNG, WEBP и GIF';
    }
    if (file.size === 0) {
        return 'Файл пустой';
    }
    if (file.size > MAX_AVATAR_BYTES) {
        return 'Аватар должен быть не больше 5 МБ';
    }
    return null;
}

export async function fetchAvatar(): Promise<string | null> {
    try {
        const result = await apiFetch<{ url: string }>('/user/avatar/url');
        return result.url || null;
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
            return null;
        }
        throw error;
    }
}

function objectUrlFor(url: string, blob: Blob): string {
    const existing = objectUrls.get(url);
    if (existing) return existing;
    const created = URL.createObjectURL(blob);
    objectUrls.set(url, created);
    return created;
}

function revokeObjectUrl(url: string) {
    const existing = objectUrls.get(url);
    if (!existing) return;
    URL.revokeObjectURL(existing);
    objectUrls.delete(url);
}

async function rememberAvatar(url: string, blob: Blob, epoch: number) {
    if (epoch !== avatarEpoch) return;
    const stale = await db.avatars.where('url').notEqual(url).primaryKeys();
    if (epoch !== avatarEpoch) return;
    if (stale.length > 0) {
        await db.avatars.bulkDelete(stale);
        for (const staleUrl of stale) revokeObjectUrl(String(staleUrl));
    }
    if (epoch !== avatarEpoch) return;
    await db.avatars.put({ url, blob, updatedAt: Date.now() });
    if (epoch !== avatarEpoch) {
        await db.avatars.delete(url);
        revokeObjectUrl(url);
    }
}

async function forgetAvatars(epoch: number) {
    const urls = await db.avatars.toCollection().primaryKeys();
    if (epoch !== avatarEpoch) return;
    await db.avatars.clear();
    if (epoch !== avatarEpoch) return;
    for (const url of urls) revokeObjectUrl(String(url));
}

export async function clearAvatarCache(queryClient: QueryClient) {
    const epoch = ++avatarEpoch;
    memoryAvatar = null;
    await queryClient.cancelQueries({ queryKey: avatarQueryKey });
    await queryClient.cancelQueries({ queryKey: cachedAvatarQueryKey });
    await queryClient.cancelQueries({ queryKey: avatarImageQueryKeyRoot });
    if (epoch !== avatarEpoch) return;
    queryClient.removeQueries({ queryKey: avatarQueryKey });
    queryClient.removeQueries({ queryKey: cachedAvatarQueryKey });
    queryClient.removeQueries({ queryKey: avatarImageQueryKeyRoot });
    await forgetAvatars(epoch);
}

async function downloadAvatar(url: string): Promise<Blob> {
    try {
        const response = await fetch(url);
        if (response.ok) {
            const blob = await response.blob();
            const type = blob.type;
            if (blob.size > 0 && (type === '' || type.startsWith('image/'))) return blob;
        }
    } catch {
        // Публичный URL может быть недоступен для fetch из-за CORS.
    }
    return apiFetchBlob('/user/avatar');
}

async function readCachedAvatar(): Promise<CachedAvatar | null> {
    const rows = await db.avatars.toArray();
    const record = rows.sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (!record?.blob || !record.url) return null;
    return { url: record.url, src: objectUrlFor(record.url, record.blob) };
}

void readCachedAvatar()
    .then((cached) => {
        if (memoryAvatar === undefined) memoryAvatar = cached;
    })
    .catch((error) => console.error(error));

// Ссылка не меняется до новой загрузки, поэтому байты храним по ней.
async function loadAvatarImage(url: string, epoch: number): Promise<string> {
    const cached = await db.avatars.get(url);
    if (cached?.blob) return objectUrlFor(url, cached.blob);
    const blob = await downloadAvatar(url);
    if (epoch !== avatarEpoch) return objectUrlFor(url, blob);
    try {
        await rememberAvatar(url, blob, epoch);
    } catch (error) {
        console.error(error);
    }
    return objectUrlFor(url, blob);
}

export function useCachedAvatar() {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: cachedAvatarQueryKey,
        queryFn: async () => {
            const epoch = avatarEpoch;
            const cached = await readCachedAvatar();
            if (epoch !== avatarEpoch) return null;
            const knownUrl = queryClient.getQueryData<string | null>(avatarQueryKey);
            if (knownUrl === null) {
                memoryAvatar = null;
                return null;
            }
            memoryAvatar = cached;
            return cached;
        },
        ...(memoryAvatar !== undefined ? { initialData: memoryAvatar } : {}),
        staleTime: Infinity,
        gcTime: 24 * 60 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}

export function useAvatar() {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: avatarQueryKey,
        queryFn: async () => {
            const epoch = avatarEpoch;
            const url = await fetchAvatar();
            if (epoch !== avatarEpoch) return url;
            if (!url) {
                memoryAvatar = null;
                queryClient.setQueryData(cachedAvatarQueryKey, null);
                void forgetAvatars(epoch).catch((error) => console.error(error));
            }
            return url;
        },
        retry: false,
    });
}

export function useAvatarImage(url: string | null) {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: url ? avatarImageQueryKey(url) : ['avatar-image'],
        enabled: url != null,
        queryFn: async () => {
            const epoch = avatarEpoch;
            const src = await loadAvatarImage(url!, epoch);
            if (epoch !== avatarEpoch) return src;
            memoryAvatar = { url: url!, src };
            queryClient.setQueryData(cachedAvatarQueryKey, memoryAvatar);
            return src;
        },
        staleTime: Infinity,
        gcTime: 24 * 60 * 60 * 1000,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        retry: false,
    });
}

export function useUploadAvatar() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            const body = new FormData();
            body.append('file', file);
            const result = await apiFetch<{ url: string }>('/user/avatar', {
                method: 'POST',
                body,
            });
            if (!result?.url) {
                throw new ApiError(500, 'Сервер не вернул ссылку на аватар');
            }
            return result.url;
        },
        onSuccess: async (url, file) => {
            const epoch = avatarEpoch;
            try {
                await rememberAvatar(url, file, epoch);
            } catch (error) {
                console.error(error);
            }
            if (epoch !== avatarEpoch) return;
            const src = objectUrlFor(url, file);
            memoryAvatar = { url, src };
            queryClient.setQueryData(cachedAvatarQueryKey, memoryAvatar);
            queryClient.setQueryData(avatarImageQueryKey(url), src);
            queryClient.setQueryData(avatarQueryKey, url);
        },
    });
}

export function useDeleteAvatar() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => apiFetch<void>('/user/avatar', { method: 'DELETE' }),
        onSuccess: () => {
            const epoch = ++avatarEpoch;
            memoryAvatar = null;
            queryClient.setQueryData(avatarQueryKey, null);
            queryClient.setQueryData(cachedAvatarQueryKey, null);
            queryClient.removeQueries({ queryKey: avatarImageQueryKeyRoot });
            void forgetAvatars(epoch).catch((error) => console.error(error));
        },
    });
}

export function useAvatarDisplay() {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const cachedQuery = useCachedAvatar();
    const avatarQuery = useAvatar();
    const cached = cachedQuery.data ?? null;
    const remoteSrc = avatarQuery.isSuccess ? avatarQuery.data : undefined;
    const needsFreshImage = typeof remoteSrc === 'string' && remoteSrc !== cached?.url;
    const imageQuery = useAvatarImage(needsFreshImage ? remoteSrc : null);
    const freshSrc = imageQuery.data ?? null;
    const showFresh = needsFreshImage && freshSrc != null && failedSrc !== freshSrc;
    const showCached =
        !showFresh && cached != null && failedSrc !== cached.src && remoteSrc !== null && !imageQuery.isError;
    const showRemote =
        !showFresh &&
        !showCached &&
        typeof remoteSrc === 'string' &&
        failedSrc !== remoteSrc &&
        (imageQuery.isError || (freshSrc != null && failedSrc === freshSrc));
    const src = showFresh ? freshSrc : showCached ? cached.src : showRemote ? remoteSrc : defaultAvatar;
    const hasAvatar = avatarQuery.isSuccess ? avatarQuery.data != null : cached != null;

    return {
        src,
        hasAvatar,
        onImageError: () => {
            if (src !== defaultAvatar) setFailedSrc(src);
        },
    };
}
