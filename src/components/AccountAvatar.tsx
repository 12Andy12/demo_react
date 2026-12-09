import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useAvatarDisplay, useDeleteAvatar, useUploadAvatar, validateAvatarFile } from "@/lib/avatar";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "cn";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

function hasFiles(event: DragEvent): boolean {
    return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

function overDocumentDrop(event: DragEvent): boolean {
    const target = event.target;
    return target instanceof Element && target.closest("[data-file-drop='documents']") !== null;
}

export function AccountAvatar() {
    const upload = useUploadAvatar();
    const remove = useDeleteAvatar();
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);
    const { src, hasAvatar, onImageError } = useAvatarDisplay();
    const busy = upload.isPending || remove.isPending;
    const canDelete = hasAvatar && !busy;

    const uploadFile = (file: File) => {
        if (upload.isPending || remove.isPending) return;
        const validationError = validateAvatarFile(file);
        if (validationError) {
            setLocalError(validationError);
            return;
        }
        setLocalError(null);
        upload.reset();
        remove.reset();
        upload.mutate(file);
    };
    const uploadFromDrop = useEffectEvent((file: File) => {
        uploadFile(file);
    });

    useEffect(() => {
        let depth = 0;

        const onDragEnter = (event: DragEvent) => {
            if (!hasFiles(event)) return;
            if (overDocumentDrop(event)) {
                depth = 0;
                setDragging(false);
                return;
            }
            event.preventDefault();
            depth += 1;
            setDragging(true);
        };
        const onDragOver = (event: DragEvent) => {
            if (!hasFiles(event) || overDocumentDrop(event)) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
        };
        const onDragLeave = (event: DragEvent) => {
            if (!hasFiles(event) || overDocumentDrop(event)) return;
            depth -= 1;
            if (depth <= 0) {
                depth = 0;
                setDragging(false);
            }
        };
        const onDrop = (event: DragEvent) => {
            if (!hasFiles(event)) return;
            if (overDocumentDrop(event)) {
                depth = 0;
                setDragging(false);
                return;
            }
            event.preventDefault();
            depth = 0;
            setDragging(false);
            const file = event.dataTransfer?.files[0];
            if (file) uploadFromDrop(file);
        };
        const onDragEnd = () => {
            depth = 0;
            setDragging(false);
        };

        window.addEventListener("dragenter", onDragEnter);
        window.addEventListener("dragover", onDragOver);
        window.addEventListener("dragleave", onDragLeave);
        window.addEventListener("drop", onDrop);
        window.addEventListener("dragend", onDragEnd);
        return () => {
            window.removeEventListener("dragenter", onDragEnter);
            window.removeEventListener("dragover", onDragOver);
            window.removeEventListener("dragleave", onDragLeave);
            window.removeEventListener("drop", onDrop);
            window.removeEventListener("dragend", onDragEnd);
        };
    }, []);

    const message =
        localError ||
        upload.error?.message ||
        remove.error?.message;

    return (
        <div className="flex w-full flex-col items-center gap-3">
            <button
                type="button"
                className={cn(
                    "relative size-32 overflow-hidden rounded-full border border-border bg-muted shadow-sm",
                    "cursor-pointer outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring/50",
                    dragging && "ring-3 ring-primary",
                    busy && "pointer-events-none",
                )}
                aria-label="Загрузить аватар"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
            >
                <img
                    src={src}
                    alt="Аватар"
                    draggable={false}
                    className="size-full object-cover"
                    onError={onImageError}
                />
                {busy && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                        <Spinner className="size-8" />
                    </span>
                )}
                {dragging && !busy && (
                    <span className="absolute inset-0 flex items-center justify-center bg-primary/70 px-3 text-center text-xs font-medium text-primary-foreground">
                        Отпустите, чтобы загрузить
                    </span>
                )}
            </button>
            <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) 
                        uploadFile(file);
                }}
            />
            <FieldDescription className="text-center">
                Нажмите на аватар или перетащите изображение в окно браузера
            </FieldDescription>
            <Button
                type="button"
                variant="destructive"
                disabled={!canDelete}
                onClick={() => {
                    setLocalError(null);
                    upload.reset();
                    remove.mutate();
                }}
            >
                Удалить аватар
            </Button>
            {message ? <FieldError className="text-center">{message}</FieldError> : null}
        </div>
    );
}
