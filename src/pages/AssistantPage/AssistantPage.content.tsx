import { t, type Dictionary } from "intlayer";

const assistantContent = {
  key: "assistant",
  content: {
    title: t({
      en: "Assistant",
      ru: "Ассистент",
    }),
    signIn: t({
      en: "Sign in to talk to the assistant.",
      ru: "Войдите, чтобы говорить с ассистентом.",
    }),
    placeholder: t({
      en: "Message",
      ru: "Сообщение",
    }),
    send: t({
      en: "Send",
      ru: "Отправить",
    }),
    stop: t({
      en: "Stop",
      ru: "Остановить",
    }),
    stopped: t({
      en: "Stopped",
      ru: "Остановлено",
    }),
    newChat: t({
      en: "New chat",
      ru: "Новый диалог",
    }),
    model: t({
      en: "Model",
      ru: "Модель",
    }),
    empty: t({
      en: "Ask something. The reply streams as the model writes it.",
      ru: "Спросите что-нибудь. Ответ появляется по мере генерации.",
    }),
    reasoning: t({
      en: "Thoughts",
      ru: "Рассуждение",
    }),
    tool: t({
      en: "Tool",
      ru: "Инструмент",
    }),
    citation: t({
      en: "Note",
      ru: "Заметка",
    }),
    unavailable: t({
      en: "The assistant is unavailable.",
      ru: "Ассистент недоступен.",
    }),
  },
} satisfies Dictionary;

export default assistantContent;
