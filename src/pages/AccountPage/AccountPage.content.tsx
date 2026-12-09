import { t, type Dictionary } from "intlayer";

const accountContent = {
  key: "account",
  content: {
    settings: t({
      en: "Settings",
      ru: "Настройки",
    }),
    documents: t({
      en: "Documents",
      ru: "Документы",
    }),
    logout: t({
      en: "Log out",
      ru: "Выйти",
    }),
    drop: t({
      en: "Drop a PDF onto the page",
      ru: "Перетащите PDF на страницу",
    }),
    add: t({
      en: "Add",
      ru: "Добавить",
    }),
    remove: t({
      en: "Delete",
      ru: "Удалить",
    }),
    empty: t({
      en: "No files yet",
      ru: "Файлов пока нет",
    }),
    pdfOnly: t({
      en: "Only PDF files",
      ru: "Нужен PDF",
    }),
    unavailable: t({
      en: "Could not update the files.",
      ru: "Не удалось обновить файлы.",
    }),
  },
} satisfies Dictionary;

export default accountContent;
