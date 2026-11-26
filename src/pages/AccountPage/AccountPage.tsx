import { AccountAvatar } from "@/components/AccountAvatar";
import { LoginForm } from "@/components/LoginForm";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useLogin, useLogout, useRegister, useUser, type AuthMode } from "@/lib/auth";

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
        return (
            <main className="min-h-0 flex-1 overflow-y-auto py-4">
                <FieldGroup>
                    <FieldSet>
                        <FieldLegend>Ваш аккаунт</FieldLegend>
                        <AccountAvatar />
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="account-login">{user.login}</FieldLabel>
                            </Field>
                        </FieldGroup>
                    </FieldSet>
                    <Field orientation="horizontal">
                        <Button type="button" onClick={() => logoutMutation.mutate()}>
                            Logout
                        </Button>
                    </Field>
                </FieldGroup>
            </main>
        );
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
