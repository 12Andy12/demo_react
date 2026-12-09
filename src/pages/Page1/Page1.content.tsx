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
      ru: "Учебный стенд одного человека: сайт, API и ассистент, модель которого крутится на домашнем компьютере. Смысл в том, чтобы провести руками больше инструментов, а не наращивать мощности.",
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
      en: "These are neighboring tools to put a hand on. Not a plan to rent more machines.",
      ru: "Это соседние инструменты, которые хочется провести руками. Не план арендовать ещё машины.",
    }),
    next: [
      t({
        en: "Close the gaps in sign-in: a temporary lock after repeated failures, a captcha, and encrypting the token (JWE). Keycloak can be stood up beside the current auth and compared.",
        ru: "Закрыть дыры входа: временная блокировка после серии ошибок, капча и шифрование токена (JWE). Keycloak можно поставить рядом со своей авторизацией и сравнить.",
      }),
      t({
        en: "End-to-end tests and idempotent requests. Keep secrets in a proper store instead of a loose .env.",
        ru: "Сквозные тесты и идемпотентность запросов. Секреты держать в нормальном хранилище, а не россыпью в .env.",
      }),
      t({
        en: "Accept text, spreadsheets, and Word files, not only PDF. Replace the assistant's test tools with MCP.",
        ru: "Принимать текст, таблицы и Word, не только PDF. Тестовые инструменты ассистента заменить на MCP.",
      }),
      t({
        en: "Finish background indexing. The queue is already there, but a PDF is still processed inside the upload request.",
        ru: "Довести фоновую индексацию. Очередь уже есть, но PDF всё ещё считается прямо в запросе загрузки.",
      }),
      t({
        en: "Look at VictoriaMetrics, Vector, and Fluent Bit next to the current monitoring. As separate experiments: Go, Flask, Celery, and Kafka.",
        ru: "Посмотреть VictoriaMetrics, Vector и Fluent Bit рядом с текущим мониторингом. Отдельными экспериментами — Go, Flask, Celery и Kafka.",
      }),
    ],
  },
} satisfies Dictionary;

export default page1Content;
