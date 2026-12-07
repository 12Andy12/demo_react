import { t, type Dictionary } from "intlayer";

const cookieNoticeContent = {
  key: "cookie-notice",
  content: {
    label: t({
      en: "Cookie notice",
      ru: "Предупреждение о куках",
    }),
    notice: t({
      en: "Um, I kinda use cookies. Cope.",
      ru: "Эм, я тут вроде как куки использую, смирись",
    }),
    accept: t({
      en: "Whatever you say, boss",
      ru: "Как скажешь, бос",
    }),
    decline: t({
      en: "Nooo, I don't wannaaa",
      ru: "Неет, я не хочуу",
    }),
    sulk: t({
      en: "Cry about it",
      ru: "Ну поплачь",
    }),
  },
} satisfies Dictionary;

export default cookieNoticeContent;
