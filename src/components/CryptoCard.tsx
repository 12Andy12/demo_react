import type { ComponentProps } from "react"
import { useQuery } from "@tanstack/react-query"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils";
import { useIntlayer, useLocale } from "react-intlayer";
import { Spinner } from "@/components/ui/spinner"
import questionMark from "@/assets/question_mark.svg"
export type Cryptocurrency = {
    circulating_supply: string;
    cmc_rank: number;
    date_added: string;
    id: number;
    infinite_supply: boolean;
    last_updated: string;
    max_supply: string | null;
    name: string;
    num_market_pairs: number;
    slug: string;
    symbol: string;
    total_supply: string;
};

import { db } from "@/lib/db";

type CryptoCardProps = ComponentProps<typeof Card> & {
    cryptocurrency: Cryptocurrency | null;
};

const logoExtensions = ["gif", "png"] as const;
// Периодичность обновления: 1 дней в миллисекундах
const LOGO_TTL = 1 * 24 * 60 * 60 * 1000;

function coinLogoUrl(id: number, extension: (typeof logoExtensions)[number]) {
    return `https://s2.coinmarketcap.com/static/img/coins/64x64/${id}.${extension}`;
}

async function resolveCoinLogo(id: number) {
    const now = Date.now();

    // Проверяем наличие в IndexedDB
    const cached = await db.logos.get(id);
    if (cached) {
        const isExpired = now - cached.updatedAt > LOGO_TTL;

        // Если данные свежие, отдаем из БД
        if (!isExpired) {
            if (cached.blob)
                return URL.createObjectURL(cached.blob)
            if (cached.fallbackUrl)
                return cached.fallbackUrl
        }
    }
    // Если в БД пусто или срок истек — качаем из сети
    for (const extension of logoExtensions) {
        const url = coinLogoUrl(id, extension);
        try {
            const response = await fetch(url);
            if (!response.ok)
                continue;

            const blob = await response.blob();
            if (!blob.type.startsWith("image/"))
                continue;

            // Сохраняем свежий Blob в IndexedDB
            await db.logos.put({
                id,
                blob,
                updatedAt: now,
            });
            // Возвращаем URL Blob'а для отображения
            return URL.createObjectURL(blob);
        } catch {
            // Fallback при ошибке CORS
            const loaded = await new Promise<boolean>((resolve) => {
                const image = new Image();
                image.onload = () => resolve(true);
                image.onerror = () => resolve(false);
                image.src = url;
            });
            if (loaded) {
                // Сохраняем fallback URL в IndexedDB
                await db.logos.put({
                    id,
                    fallbackUrl: url,
                    updatedAt: now,
                });
                return url;
            }
        }
    }
    // Страховка: если сети нет, но в БД осталась старая иконка — лучше показать её, чем ошибку
    if (cached) {
        if (cached.blob)
            return URL.createObjectURL(cached.blob);
        if (cached.fallbackUrl)
            return cached.fallbackUrl;
    }

    // Если не удалось загрузить ничего — ошибка
    throw new Error("Coin logo not found");
}

function CoinLogo({ id, name }: { id: number; name: string }) {
    const { data: src, isPending, isError } = useQuery({
        queryKey: ["coin-logo", id],
        queryFn: () => resolveCoinLogo(id),
        staleTime: Infinity,
        gcTime: 24 * 60 * 60 * 1000,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        retry: false,
    });

    if (isPending) {
        return (
            <div className="flex size-10 shrink-0 items-center justify-center">
                <Spinner className="size-6" />
            </div>
        );
    }

    if (isError || !src) {
        return (
            <img
                src={questionMark}
                alt=""
                width={40}
                height={40}
                className="size-10 shrink-0"
            />
        );
    }

    return (
        <img
            src={src}
            alt={name}
            width={40}
            height={40}
            className="size-10 shrink-0"
        />
    );
}

function formatDate(value: string, locale: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return date.toLocaleString(locale);
}

export function CryptoCard({ className, cryptocurrency, ...props }: CryptoCardProps) {
    const tr = useIntlayer("page-2");
    const { locale } = useLocale();
    const details = cryptocurrency
        ? [
            { key: "circulating_supply", label: tr.circulating_supply, value: cryptocurrency.circulating_supply },
            { key: "total_supply", label: tr.total_supply, value: cryptocurrency.total_supply },
            { key: "max_supply", label: tr.max_supply, value: cryptocurrency.max_supply ?? "—" },
            { key: "market_pairs", label: tr.market_pairs, value: String(cryptocurrency.num_market_pairs) },
            { key: "infinite_supply", label: tr.infinite_supply, value: cryptocurrency.infinite_supply ? tr.yes : tr.no },
            { key: "date_added", label: tr.date_added, value: formatDate(cryptocurrency.date_added, locale) },
        ]
        : [];

    return (
        <Card className={cn(className)} {...props}>
            <CardHeader>
                <div className="flex items-center gap-3 text-left">
                    {cryptocurrency && (
                        <CoinLogo id={cryptocurrency.id} name={cryptocurrency.name} />
                    )}
                    <div>
                        <CardTitle>{cryptocurrency?.name ?? tr.no_selection}</CardTitle>
                        <CardDescription>
                            {cryptocurrency?.symbol ?? tr.choose_cryptocurrency}
                        </CardDescription>
                    </div>
                </div>
                {cryptocurrency && <CardAction>#{cryptocurrency.cmc_rank}</CardAction>}
            </CardHeader>
            {cryptocurrency && (
                <>
                    <CardContent>
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-left">
                            {details.map((detail) => (
                                <div key={detail.key} className="contents">
                                    <dt className="text-muted-foreground">{detail.label}</dt>
                                    <dd>{detail.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                    <CardFooter>
                        <p>{tr.updated} {formatDate(cryptocurrency.last_updated, locale)}</p>
                    </CardFooter>
                </>
            )}
        </Card>
    )
}
