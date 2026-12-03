import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/queryClient";
import { cn } from "cn";

type ConfirmState = { ok: boolean; message: string };

// Строгий режим React вызывает эффект дважды. Одно письмо подтверждается одним запросом.
const confirmations = new Map<string, Promise<ConfirmState>>();

function confirmEmail(token: string): Promise<ConfirmState> {
    const existing = confirmations.get(token);
    if (existing) 
        return existing;
    const pending = apiFetch<{ detail: string }>(`/user/verify/confirm?token=${encodeURIComponent(token)}`)
        .then((body) => ({ ok: true, message: body.detail }))
        .catch((error: unknown) => ({
            ok: false,
            message: error instanceof Error && error.message ? error.message : "Ссылка недействительна или устарела",
        }));
    confirmations.set(token, pending);
    return pending;
}

export function EmailConfirmPage() {
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    const [state, setState] = useState<ConfirmState | null>(null);

    useEffect(() => {
        let active = true;
        const run = token
            ? confirmEmail(token)
            : Promise.resolve({ ok: false, message: "Ссылка недействительна или устарела" });
        void run.then((result) => {
            if (active) setState(result);
        });
        return () => {
            active = false;
        };
    }, [token]);

    const title = state === null ? "Проверяем ссылку" : state.ok ? "Почта подтверждена" : "Почта не подтверждена";
    const text = state === null ? "Секунду." : state.ok ? "Можно вернуться на сайт." : state.message;

    return (
        <main className="mx-auto flex min-h-0 w-full max-w-md flex-1 items-center px-4 py-10">
            <section className="w-full rounded-lg border bg-background p-6 text-center shadow-md">
                <h1 className="text-xl font-medium text-foreground">{title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                <a href="/" className={cn(buttonVariants(), "mt-6")}>
                    На сайт
                </a>
            </section>
        </main>
    );
}
