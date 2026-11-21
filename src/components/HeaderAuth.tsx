import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAvatarDisplay } from "@/lib/avatar";
import { useUser } from "@/lib/auth";

type HeaderAuthProps = {
    onSignIn: () => void;
    onSignUp: () => void;
    onOpenAccount: () => void;
};

export function HeaderAuth({ onSignIn, onSignUp, onOpenAccount }: HeaderAuthProps) {
    const { data: user, isLoading } = useUser();

    if (isLoading) {
        return <Spinner className="size-4" />;
    }

    if (!user) {
        return (
            <>
                <Button type="button" variant="outline" onClick={onSignIn}>
                    Sign in
                </Button>
                <Button type="button" onClick={onSignUp}>
                    Sign up
                </Button>
            </>
        );
    }

    return <HeaderAvatar onClick={onOpenAccount} />;
}

function HeaderAvatar({ onClick }: { onClick: () => void }) {
    const { src, onImageError } = useAvatarDisplay();

    return (
        <button
            type="button"
            aria-label="Account"
            onClick={onClick}
            className="size-8 shrink-0 overflow-hidden rounded-full border border-border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
            <img src={src} alt="" draggable={false} className="size-full object-cover" onError={onImageError} />
        </button>
    );
}
