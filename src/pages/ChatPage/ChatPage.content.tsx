import { t, type Dictionary } from "intlayer";

const chatContent = {
  key: "chat",
  content: {
    title: t({
      en: "Chat",
      ru: "Чат",
    }),
    signIn: t({
      en: "Sign in to open the chat.",
      ru: "Войдите, чтобы открыть чат.",
    }),
    peerLogin: t({
      en: "Login",
      ru: "Логин",
    }),
    open: t({
      en: "Open",
      ru: "Открыть",
    }),
    emptyList: t({
      en: "No conversations yet",
      ru: "Диалогов пока нет",
    }),
    pickConversation: t({
      en: "Choose a conversation",
      ru: "Выберите диалог",
    }),
    message: t({
      en: "Message",
      ru: "Сообщение",
    }),
    send: t({
      en: "Send",
      ru: "Отправить",
    }),
    earlier: t({
      en: "Earlier",
      ru: "Раньше",
    }),
    notConnected: t({
      en: "No connection",
      ru: "Нет соединения",
    }),
    loading: t({
      en: "Loading",
      ru: "Загрузка",
    }),
    back: t({
      en: "Back",
      ru: "Назад",
    }),
  },
} satisfies Dictionary;

export default chatContent;
