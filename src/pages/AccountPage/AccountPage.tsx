import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { AccountAvatar } from "@/components/AccountAvatar";
import { AccountDocuments } from "@/pages/AccountPage/AccountDocuments";
import { LoginForm } from "@/components/LoginForm";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useLogin, useLogout, useRegister, useUpdateEmail, useUser, useVerifyEmail, type AuthMode } from "@/lib/auth";
import { useAvatarDisplay } from "@/lib/avatar";
import { ApiError } from "@/lib/queryClient";
import { cn } from "cn";

type AccountTab = "settings" | "documents";

export function AccountPage({
    mode,
    onModeChange,
}: {
    mode: AuthMode;
    onModeChange: (mode: AuthMode) => void;
}) {
    const { data: user, isLoading } = useUser();
    const loginMutation = useLogin();
    const registerMutation = useRegister();
    const logoutMutation = useLogout();

    if (isLoading) return <Spinner />;

    if (user) {
        return <AccountDesk login={user.login} email={user.email} verified={user.verification} onLogout={() => logoutMutation.mutate()} logoutPending={logoutMutation.isPending} />;
    }

    return (
        <main className="min-h-0 flex-1 overflow-y-auto py-4">
            <LoginForm
                className="mx-auto my-auto w-full max-w-md rounded-lg border p-4 shadow-md"
                mode={mode}
                onModeChange={onModeChange}
                onLogin={loginMutation.mutate}
                onRegister={registerMutation.mutate}
                onClearErrors={() => {
                    loginMutation.reset();
                    registerMutation.reset();
                    logoutMutation.reset();
                }}
                errorMessage={loginMutation.error?.message || registerMutation.error?.message || logoutMutation.error?.message}
                isLoading={loginMutation.isPending || registerMutation.isPending || logoutMutation.isPending}
            />
        </main>
    );
}

function AccountDesk({
    login,
    email,
    verified,
    onLogout,
    logoutPending,
}: {
    login: string;
    email: string | null;
    verified: boolean;
    onLogout: () => void;
    logoutPending: boolean;
}) {
    const tr = useIntlayer("account");
    const { src, onImageError } = useAvatarDisplay();
    const [tab, setTab] = useState<AccountTab>("settings");

    return (
        <main className="flex min-h-0 flex-1 flex-col md:flex-row">
            <aside className="flex shrink-0 flex-col gap-3 border-b p-3 md:w-56 md:border-r md:border-b-0">
                <div className="flex items-center gap-2">
                    <img
                        src={src}
                        alt=""
                        draggable={false}
                        className="size-10 shrink-0 rounded-full border border-border object-cover"
                        onError={onImageError}
                    />
                    <p className="min-w-0 truncate text-sm">{login}</p>
                </div>
                <nav className="flex gap-1 md:flex-col">
                    <TabButton active={tab === "settings"} onClick={() => setTab("settings")}>
                        {tr.settings}
                    </TabButton>
                    <TabButton active={tab === "documents"} onClick={() => setTab("documents")}>
                        {tr.documents}
                    </TabButton>
                </nav>
                <Button type="button" variant="outline" className="md:mt-auto" disabled={logoutPending} onClick={onLogout}>
                    {tr.logout}
                </Button>
            </aside>
            {tab === "settings" ? (
                <section className="min-h-0 flex-1 overflow-y-auto p-4">
                    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
                        <AccountAvatar />
                        <AccountEmailForm email={email} verified={verified} />
                    </div>
                </section>
            ) : (
                <section className="flex min-h-0 min-w-0 flex-1 flex-col">
                    <AccountDocuments />
                </section>
            )}
        </main>
    );
}

function TabButton({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            className={cn(
                "rounded-md px-3 py-2 text-left text-sm",
                active ? "bg-muted font-medium" : "hover:bg-muted/60",
            )}
            aria-current={active ? "page" : undefined}
            onClick={onClick}
        >
            {children}
        </button>
    );
}

const VERIFY_COOLDOWN_MS = 60_000;

function AccountEmailForm({ email, verified }: { email: string | null; verified: boolean }) {
    const updateEmail = useUpdateEmail();
    const verifyEmail = useVerifyEmail();
    const [value, setValue] = useState(email ?? "");
    const [seenEmail, setSeenEmail] = useState(email);
    const [cooldownUntil, setCooldownUntil] = useState(0);
    const [now, setNow] = useState(() => Date.now());

    if (email !== seenEmail) {
        setSeenEmail(email);
        setValue(email ?? "");
        setCooldownUntil(0);
    }

    useEffect(() => {
        if (cooldownUntil <= Date.now()) return;
        const timer = window.setInterval(() => {
            const current = Date.now();
            setNow(current);
            if (current >= cooldownUntil) window.clearInterval(timer);
        }, 250);
        return () => window.clearInterval(timer);
    }, [cooldownUntil]);

    const remaining = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

    const unchanged = value.trim() === (email ?? "");

    const handleSubmit: React.ComponentProps<"form">["onSubmit"] = (event) => {
        event.preventDefault();
        updateEmail.mutate(value);
    };

    return (
        <form onSubmit={handleSubmit}>
            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="account-email">Email</FieldLabel>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Input
                            id="account-email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="name@example.com"
                            className="max-w-sm"
                            disabled={updateEmail.isPending}
                            value={value}
                            onChange={(event) => {
                                setValue(event.target.value);
                                updateEmail.reset();
                            }}
                        />
                        {!verified && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <span>Почта не подтверждена,</span>
                                <Button
                                    type="button"
                                    variant="link"
                                    size="sm"
                                    className="h-auto px-0"
                                    disabled={verifyEmail.isPending || remaining > 0}
                                    onClick={() => {
                                        verifyEmail.mutate(undefined, {
                                            onSuccess: () => setCooldownUntil(Date.now() + VERIFY_COOLDOWN_MS),
                                            onError: (error) => {
                                                if (error instanceof ApiError && error.status === 429) {
                                                    setCooldownUntil(Date.now() + VERIFY_COOLDOWN_MS);
                                                }
                                            },
                                        });
                                    }}
                                >
                                    {remaining > 0 ? `через ${remaining} с` : "подтвердить"}
                                </Button>
                            </div>
                        )}
                    </div>
                    {verifyEmail.isSuccess && !verified && (
                        <p className="text-sm text-muted-foreground">
                            Письмо отправлено. Откройте ссылку из письма.
                        </p>
                    )}
                    {verifyEmail.error && (
                        <p role="alert" className="text-sm text-destructive">
                            {verifyEmail.error.message}
                        </p>
                    )}
                    {updateEmail.error && (
                        <p role="alert" className="text-sm text-destructive">
                            {updateEmail.error.message}
                        </p>
                    )}
                </Field>
                <Field orientation="horizontal">
                    <Button type="submit" disabled={updateEmail.isPending || unchanged}>
                        {updateEmail.isPending ? "Сохранение..." : "Сохранить"}
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    );
}
