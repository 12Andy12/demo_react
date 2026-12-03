import { CryptoCard, type Cryptocurrency } from "@/components/CryptoCard";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { useQuery } from "@tanstack/react-query";
import { apiFetch, ApiError } from "@/lib/queryClient";
import error404 from "@/assets/error_404.png";

// const fetchCryptocurrencies = async (errorText: string) => {
//   const response = await fetch("http://127.0.0.1:8000/api/v1/coin_market_cap/cryptocurrency");
//   if (!response.ok) {
//     throw new Error(`${errorText}: ${response.status}`);
//   }
//   return response.json();
// };

export function Coins() {
  const tr = useIntlayer("page-2");
  const { data: user, isLoading: isUserLoading } = useUser();
  const verified = user?.verification === true;
  // const [cryptocurrencies, setCryptocurrencies] = useState<Cryptocurrency[]>([]);
  const {
    data: cryptocurrencies = [],
    isLoading,
    isError,
  } = useQuery<Cryptocurrency[]>({
    queryKey: ['cryptocurrencies'],
    // Используем apiFetch вместо обычного fetch (укажите путь относительно BASE_URL)
    queryFn: () => apiFetch<Cryptocurrency[]>('/coin_market_cap/cryptocurrency'),
    enabled: verified,
    staleTime: 60 * 1000,
    // Не повторять запрос 3 раза при 401 (не авторизован)
    retry: (failureCount, err) => {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403))
        return false;
      return failureCount < 2;
    },
  });

  const [currentCryptocurrency, setCurrentCryptocurrency] = useState<Cryptocurrency | null>(null);

  if (isUserLoading) {
    return (
      <main className="flex h-full w-full items-center justify-center">
        <Spinner className="size-6" aria-label={String(tr.loading)} />
      </main>
    );
  }

  if (!user) {
    return <CoinsNotice>{tr.sign_in}</CoinsNotice>;
  }

  if (!verified) {
    return <CoinsNotice>{tr.email_not_confirmed}</CoinsNotice>;
  }

  if (isError) {
    return (
      <div className="flex h-full w-full items-center justify-center p-4">
        <img
          src={error404}
          alt="Ошибка 404"
          className="max-h-96 w-full max-w-md object-contain"
        />
      </div>
    );
  }
  return (
    <main className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      <div className="flex min-h-0 w-full flex-1 flex-col items-stretch md:flex-row md:items-start">
        {isLoading ? (
          <div className="flex h-full w-full max-w-sm items-center justify-center">
            <Spinner className="size-6" aria-label={String(tr.loading)} />
          </div>
        ) : (
          <ul className="flex h-44 min-h-0 w-full max-w-none flex-col gap-2 overflow-y-auto scrollbar-gutter-stable md:h-full md:max-w-sm">
            {cryptocurrencies.map((cryptocurrency: Cryptocurrency) => {
              const selected = currentCryptocurrency?.id === cryptocurrency.id;

              return (
                <li key={cryptocurrency.id} className="pe-3">
                  <Button
                    variant="ghost"
                    aria-pressed={selected}
                    className={cn(
                      "w-full justify-start font-normal",
                      selected && "bg-muted hover:bg-muted",
                    )}
                    onClick={() => setCurrentCryptocurrency(cryptocurrency)}
                  >
                    {cryptocurrency.name}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        <div aria-hidden className="h-px w-full shrink-0 bg-border md:h-auto md:w-px md:self-stretch" />
        <CryptoCard
          cryptocurrency={currentCryptocurrency}
          className="mx-auto my-4 flex w-full max-w-sm shrink-0 md:my-auto"
        />
      </div>
    </main>
  );
}

function CoinsNotice({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex h-full min-h-0 w-full items-center justify-center p-6">
      <p className="text-center text-sm text-muted-foreground">{children}</p>
    </main>
  );
}
