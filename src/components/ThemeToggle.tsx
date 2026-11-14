import { Moon, Sun } from "lucide-react";
import { useIntlayer } from "react-intlayer";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/theme/theme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const tr = useIntlayer("theme-toggle");
  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="bg-muted"
      onClick={toggleTheme}
      aria-label={String(tr.toggle_theme)}
      title={String(tr.toggle_theme)}
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  );
}
