import { t, type Dictionary } from "intlayer";

const page1Content = {
  key: "page-1",
  content: {
    title: t({
      en: "Page 1",
      ru: "Страница 1",
    }),
  },
} satisfies Dictionary;

export default page1Content;
