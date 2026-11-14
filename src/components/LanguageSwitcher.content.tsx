import { t, type Dictionary } from "intlayer";

const languageSwitcherContent = {
  key: "language-switcher",
  content: {
    select_language: t({
      en: "Select language",
      ru: "Выберите язык",
    }),
  },
} satisfies Dictionary;

export default languageSwitcherContent;
