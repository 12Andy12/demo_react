import { useIntlayer, useLocale } from "react-intlayer";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const languages = [
    { code: "en" as const, label: "English" },
    { code: "ru" as const, label: "Русский" },
];

export function LanguageSwitcher() {
    const { locale, setLocale } = useLocale();
    const tr = useIntlayer("language-switcher");

    return (
        <Select value={locale} onValueChange={setLocale}>
            <SelectTrigger className="w-[180px] bg-muted">
                <SelectValue placeholder={tr.select_language} />
            </SelectTrigger>
            <SelectContent>
                {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                        {lang.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

