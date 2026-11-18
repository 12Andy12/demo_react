import { CryptoCard, type Cryptocurrency } from "@/components/CryptoCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/spinner"


export function Page2() {
  const [cryptocurrencies, setCryptocurrencies] = useState<Cryptocurrency[]>([]);
  const [currentCryptocurrency, setCurrentCryptocurrency] = useState<Cryptocurrency | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/coin_market_cap/cryptocurrency");
      if (!response.ok) {
        throw new Error(`Ошибка при загрузке списка: ${response.status}`);
      }
      const data = await response.json();
      setCryptocurrencies(data);
      console.log(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log("Page 2");
    fetchData();
  }, []);

  return (
    <main className="flex h-full min-h-0 w-full flex-col gap-4 overflow-hidden">
      <div className="flex min-h-0 w-full flex-1 items-start">
        {isLoading ? (
          <div className="flex h-full w-full max-w-sm items-center justify-center">
            <Spinner className="size-6" />
          </div>
        ) : (
          <ul className="flex h-full min-h-0 w-full max-w-sm flex-col gap-2 overflow-y-auto scrollbar-gutter-stable">
            {cryptocurrencies.map((cryptocurrency) => {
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
        <div aria-hidden className="w-px shrink-0 self-stretch bg-border" />
        <CryptoCard
          cryptocurrency={currentCryptocurrency}
          className="mx-auto my-auto flex w-full max-w-sm shrink-0"
        />
      </div>
    </main>
  );
}
