import { t, type Dictionary } from "intlayer";

const page2Content = {
  key: "page-2",
  content: {
    title: t({
      en: "Coins",
      ru: "Монеты",
    }),
    sign_in: t({
      en: "Sign in",
      ru: "Залогиньтесь",
    }),
    email_not_confirmed: t({
      en: "Email is not confirmed",
      ru: "Почта не подтверждена",
    }),
    no_selection: t({
      en: "No selection",
      ru: "Ничего не выбрано",
    }),
    choose_cryptocurrency: t({
      en: "Choose a cryptocurrency",
      ru: "Выберите криптовалюту",
    }),
    slug: t({
      en: "Slug",
      ru: "Слаг",
    }),
    circulating_supply: t({
      en: "Circulating supply",
      ru: "В обращении",
    }),
    total_supply: t({
      en: "Total supply",
      ru: "Общая эмиссия",
    }),
    max_supply: t({
      en: "Max supply",
      ru: "Максимальная эмиссия",
    }),
    market_pairs: t({
      en: "Market pairs",
      ru: "Торговые пары",
    }),
    infinite_supply: t({
      en: "Infinite supply",
      ru: "Бесконечная эмиссия",
    }),
    date_added: t({
      en: "Date added",
      ru: "Дата добавления",
    }),
    yes: t({
      en: "Yes",
      ru: "Да",
    }),
    no: t({
      en: "No",
      ru: "Нет",
    }),
    updated: t({
      en: "Updated",
      ru: "Обновлено",
    }),
    load_error: t({
      en: "Failed to load the list",
      ru: "Не удалось загрузить список",
    }),
    loading: t({
      en: "Loading",
      ru: "Загрузка",
    }),
  },
} satisfies Dictionary;

export default page2Content;
