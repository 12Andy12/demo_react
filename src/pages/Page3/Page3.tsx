import { useIntlayer } from "react-intlayer";
import { LoginForm } from "@/components/LoginForm";
import { useUser, useLogin, useRegister, useLogout } from "@/lib/auth";
import { Spinner } from "@/components/ui/spinner";
import { FieldGroup, FieldSet, FieldLegend, Field, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function Page3() {
  const tr = useIntlayer("page-3");
  const { data: user, isLoading } = useUser();
  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const logoutMutation = useLogout();

  if (isLoading) return (<Spinner />);

  // настройки аккаунта
  if (user) return (

    <main className="flex-1">
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Ваш аккаунт</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="checkout-7j9-card-name-43j">
                {user.login}
              </FieldLabel>
            </Field>
          </FieldGroup>
        </FieldSet>
        <Field orientation="horizontal">
          <Button type="submit" onClick={() => logoutMutation.mutate()}>
            Logout
          </Button>
        </Field>
      </FieldGroup>
    </main>
  );

  // Вход в аккаунт
  return (
    <main className="flex-1">
      <LoginForm className="w-full max-w-md p-4 rounded-lg border shadow-md mx-auto my-auto"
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
