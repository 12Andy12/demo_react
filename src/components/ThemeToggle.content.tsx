import { t, type Dictionary } from "intlayer";

const themeToggleContent = {
  key: "theme-toggle",
  content: {
    toggle_theme: t({
      en: "Toggle theme",
      ru: "Переключить тему",
    }),
  },
} satisfies Dictionary;

export default themeToggleContent;
