import { useState } from "react";
import { Cookie } from "lucide-react";
import { useIntlayer } from "react-intlayer";
import { Button } from "@/components/ui/button";

// Шутка, не согласие на трекинг. В куках только access token, без него вход не работает.
// Отказ ничего не выключает: текст меняется, баннер остаётся, пока не нажмут «как скажешь».
const STORAGE_KEY = "cookie-notice-accepted";

function readAccepted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function CookieNotice() {
  const tr = useIntlayer("cookie-notice");
  const [open, setOpen] = useState(() => !readAccepted());
  const [sulking, setSulking] = useState(false);

  if (!open) return null;

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Хранилище недоступно: баннер спрячется до следующей загрузки.
    }
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label={String(tr.label)}
      className="animate-in fade-in slide-in-from-bottom-2 -mx-3 flex shrink-0 flex-col items-center gap-3 border-t-2 border-[var(--brand)] bg-muted px-3 py-3 text-center text-sm text-foreground duration-300 md:-mx-5 md:flex-row md:justify-center md:px-5 md:text-left"
    >
      <Cookie className="size-5 shrink-0 text-[var(--brand)]" aria-hidden />
      <p key={sulking ? "sulk" : "notice"} className="m-0 max-w-md leading-snug">
        {sulking ? tr.sulk : tr.notice}
      </p>
      <div className="flex shrink-0 flex-wrap justify-center gap-2">
        <Button type="button" onClick={accept}>
          {tr.accept}
        </Button>
        {!sulking && (
          <Button type="button" variant="outline" className="bg-background" onClick={() => setSulking(true)}>
            {tr.decline}
          </Button>
        )}
      </div>
    </div>
  );
}
