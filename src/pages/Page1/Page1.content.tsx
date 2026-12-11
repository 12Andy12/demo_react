import { t, type Dictionary } from "intlayer";

const page1Content = {
  key: "page-1",
  content: {
    title: t({
      en: "Home",
      ru: "Главная",
    }),
    lead: t({
      en: "A one-person stand for trying technologies by hand: a site, an API, and an assistant whose model runs on a home PC. The point is to touch more tools, not to grow capacity.",
      ru: "Учебный стенд одного человека: сайт, API и ассистент, модель которого крутится на домашнем ПК. Смысл в том, чтобы провести руками больше инструментов, а не наращивать мощности.",
    }),
    howTitle: t({
      en: "How it is wired",
      ru: "Как устроено",
    }),
    how: [
      t({
        en: "The site is React. The browser talks only to FastAPI and keeps the session in a cookie. Caddy sits on the edge.",
        ru: "Сайт на React. Браузер говорит только с FastAPI и носит куку сессии. Снаружи стоит Caddy.",
      }),
      t({
        en: "Records live in Postgres. Redis is the cache, MinIO keeps files such as the avatar. Mail and background messages go through RabbitMQ.",
        ru: "Записи лежат в Postgres. Redis — кэш, MinIO хранит файлы вроде аватара. Почта и фоновые сообщения идут через RabbitMQ.",
      }),
      t({
        en: "People chat in their own conversations over a WebSocket. The assistant is a separate path: a LangGraph orchestrator, Qwen served by vLLM on the home PC, and embeddings on that PC's CPU. A PDF is split into fragments and searched among that user's own files.",
        ru: "Люди переписываются в своих диалогах по WebSocket. Ассистент — отдельный контур: оркестратор на LangGraph, Qwen через vLLM на домашнем ПК и эмбеддинги на процессоре того же ПК. PDF режется на фрагменты и ищется среди файлов этого пользователя.",
      }),
    ],
    doneTitle: t({
      en: "What already works",
      ru: "Что уже работает",
    }),
    done: [
      t({
        en: "Sign-in, registration, and email confirmation. The avatar is stored in object storage and the picture is cached in the browser.",
        ru: "Вход, регистрация и подтверждение почты. Аватар лежит в объектном хранилище, картинка кэшируется в браузере.",
      }),
      t({
        en: "A chat between users.",
        ru: "Чат между пользователями.",
      }),
      t({
        en: "The assistant streams its reply and keeps the thread. PDFs are uploaded, listed, and downloaded from the account. Answers use fragments of those files.",
        ru: "Ассистент отвечает потоком и помнит тред. PDF загружаются, лежат списком в аккаунте и скачиваются оттуда. Ответ опирается на фрагменты этих файлов.",
      }),
      t({
        en: "Docker and deploy. Prometheus, Grafana, and Loki. Ansible was used to set up the network path to the home PC.",
        ru: "Docker и деплой. Prometheus, Grafana и Loki. Ansible уже использовался, чтобы настроить сеть до домашнего ПК.",
      }),
    ],
    nextTitle: t({
      en: "Still to try",
      ru: "Что ещё пощупать",
    }),
    nextLead: t({
      en: "Near-term work on the assistant and the test stand. Not a plan to rent more machines.",
      ru: "Ближайшая работа по ассистенту и стенду. Не план арендовать ещё машины.",
    }),
    next: [
      t({
        en: "Move the assistant turn to real SSE end to end, instead of piping a raw HTTP byte stream through the API.",
        ru: "Перевести ход ассистента на настоящий SSE по всей цепочке, вместо проброса сырого HTTP byte stream через API.",
      }),
      t({
        en: "Add run status in the orchestrator and a way to cancel a turn that is still running.",
        ru: "Добавить статус хода в оркестраторе и возможность отменить ещё идущий запрос.",
      }),
      t({
        en: "Put LiteLLM in front of the models: pick a local vLLM or a ProxyAPI backend from a list of available models.",
        ru: "Поставить LiteLLM перед моделями: выбирать локальный vLLM или ProxyAPI из списка доступных моделей.",
      }),
      t({
        en: "Replace the assistant's demo tools with a real MCP server and useful tools, not echo stubs.",
        ru: "Заменить демо-инструменты ассистента настоящим MCP-сервером и полезными tool'ами, а не заглушками вроде echo.",
      }),
      t({
        en: "Run API tests against a local Postgres instead of in-memory sqlite.",
        ru: "Гонять тесты API на локальном Postgres, а не на sqlite в памяти.",
      }),
      t({
        en: "Take database backups before deploy and before migrations.",
        ru: "Делать бэкап базы перед деплоем и перед миграциями.",
      }),
      t({
        en: "Later: image tags by Git SHA once the release flow is clearer. Also still open: auth hardening, e2e tests, idempotency, secret storage, and background PDF indexing.",
        ru: "Позже: теги образов по Git SHA, когда станет понятнее схема релизов. Отдельно остаются: дыры входа, e2e, идемпотентность, хранение секретов и фоновая индексация PDF.",
      }),
    ],
  },
} satisfies Dictionary;

export default page1Content;
