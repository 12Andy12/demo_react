import { Button } from "@/components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "cn"
import { useState } from "react"

export function LoginForm({
    className,
    mode,
    onModeChange,
    onLogin,
    onRegister,
    onClearErrors,
    errorMessage,
    isLoading,
}: {
    className?: string
    mode: "login" | "register"
    onModeChange: (mode: "login" | "register") => void
    onLogin: (creds: { username: string; password: string }) => void
    onRegister: (creds: { username: string; password: string; email?: string }) => void
    onClearErrors: () => void
    errorMessage?: string
    isLoading?: boolean
}) {
    const isRegisterMode = mode === "register"
    const [seenMode, setSeenMode] = useState(mode)
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [passwordConfirm, setPasswordConfirm] = useState("")
    const [email, setEmail] = useState("")
    const [localErrorMessage, setLocalErrorMessage] = useState("")

    if (mode !== seenMode) {
        setSeenMode(mode)
        setPasswordConfirm("")
        setEmail("")
        setLocalErrorMessage("")
        onClearErrors()
    }
    const handleSubmit: React.ComponentProps<"form">["onSubmit"] = (e) => {
        e.preventDefault()
        if (isRegisterMode) {
            if (password !== passwordConfirm) {
                setLocalErrorMessage("Пароли не совпадают")
                return
            }
            const trimmedEmail = email.trim()
            onRegister({ username, password, ...(trimmedEmail ? { email: trimmedEmail } : {}) })
        } else {
            onLogin({ username, password })
        }
    }

    return (
        <div className={cn(className)}>
            <form onSubmit={handleSubmit}>
                <FieldGroup>
                    <FieldSet>
                        <FieldLegend>
                            {isRegisterMode ? "Регистрация" : "Вход в аккаунт"}
                        </FieldLegend>
                        <FieldDescription>
                            {isRegisterMode
                                ? "Создайте новый аккаунт. Поля со звёздочкой обязательны"
                                : "Введите ваше имя пользователя и пароль для входа в аккаунт"}
                        </FieldDescription>

                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="auth-username">
                                    <FieldName required>Username</FieldName>
                                </FieldLabel>
                                <Input
                                    id="auth-username"
                                    placeholder="login"
                                    required
                                    disabled={isLoading}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="auth-password">
                                    <FieldName required>Password</FieldName>
                                </FieldLabel>
                                <Input
                                    id="auth-password"
                                    type="password"
                                    placeholder="password"
                                    required
                                    disabled={isLoading}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </Field>

                            {isRegisterMode && (
                                <Field>
                                    <FieldLabel htmlFor="auth-password-confirm">
                                        <FieldName required>Confirm Password</FieldName>
                                    </FieldLabel>
                                    <Input
                                        id="auth-password-confirm"
                                        type="password"
                                        placeholder="confirm password"
                                        required
                                        disabled={isLoading}
                                        value={passwordConfirm}
                                        onChange={(e) => { setPasswordConfirm(e.target.value); setLocalErrorMessage("") }}
                                    />
                                </Field>
                            )}
                            {isRegisterMode && (
                                <Field>
                                    <FieldLabel htmlFor="auth-email">Email</FieldLabel>
                                    <Input
                                        id="auth-email"
                                        type="email"
                                        inputMode="email"
                                        autoComplete="email"
                                        placeholder="name@example.com"
                                        disabled={isLoading}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </Field>
                            )}
                            {isRegisterMode && localErrorMessage && (
                                <p role="alert" className="text-sm text-destructive">
                                    {localErrorMessage}
                                </p>
                            )}
                        </FieldGroup>

                        {errorMessage && (
                            <p role="alert" className="text-sm text-destructive">
                                {errorMessage}
                            </p>
                        )}
                    </FieldSet>

                    <Field orientation="horizontal">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading
                                ? "Загрузка..."
                                : isRegisterMode
                                    ? "Зарегистрироваться"
                                    : "Войти"}
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            disabled={isLoading}
                            onClick={() => onModeChange(isRegisterMode ? "login" : "register")}
                        >
                            {isRegisterMode ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Регистрация"}
                        </Button>
                    </Field>
                </FieldGroup>
            </form>
        </div>
    )
}

function FieldName({ children, required = false }: { children: string; required?: boolean }) {
    return (
        <span>
            {children}
            {required && (
                <span className="text-destructive" aria-hidden="true"> *</span>
            )}
        </span>
    )
}
