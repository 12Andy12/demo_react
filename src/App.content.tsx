import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    hello: t({
      en: "Hello",
      ru: "Привет",
    }),
    get_started: t({
      en: "Get started",
      ru: "Начнем",
    }),
    edit_and_save: t({
      en: (
        <>
          Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
        </>
      ),
      ru: (
        <>
          Измените <code>src/App.tsx</code> и сохраните, чтобы проверить{" "}
          <code>HMR</code>
        </>
      ),
    }),
    count_is: t({
      en: insert("Count is {{count}}"),
      ru: insert("Счётчик: {{count}}"),
    }),
    react_logo: t({
      en: "React logo",
      ru: "Логотип React",
    }),
    vite_logo: t({
      en: "Vite logo",
      ru: "Логотип Vite",
    }),
    documentation: t({
      en: "Documentation",
      ru: "Документация",
    }),
    questions_answered: t({
      en: "Your questions, answered",
      ru: "Ответы на ваши вопросы",
    }),
    explore_vite: t({
      en: "Explore Vite",
      ru: "Изучить Vite",
    }),
    learn_more: t({
      en: "Learn more",
      ru: "Узнать больше",
    }),
    connect_with_us: t({
      en: "Connect with us",
      ru: "Связаться с нами",
    }),
    join_community: t({
      en: "Join the Vite community",
      ru: "Присоединяйтесь к сообществу Vite",
    }),
  },
} satisfies Dictionary;

export default appContent;
