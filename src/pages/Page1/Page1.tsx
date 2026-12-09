import { useIntlayer } from "react-intlayer";

export function Page1() {
  const tr = useIntlayer("page-1");

  return (
    <main className="min-h-0 flex-1 overflow-y-auto text-left">
      <article className="mx-auto w-full max-w-3xl px-4 py-6">
        <h1>{tr.title}</h1>
        <p className="text-muted-foreground">{tr.lead}</p>
        <Section title={tr.howTitle} items={tr.how} />
        <Section title={tr.doneTitle} items={tr.done} />
        <section className="mt-10">
          <h2>{tr.nextTitle}</h2>
          <p className="mb-3 text-muted-foreground">{tr.nextLead}</p>
          <ItemList items={tr.next} />
        </section>
      </article>
    </main>
  );
}

function Section({ title, items }: { title: React.ReactNode; items: readonly React.ReactNode[] }) {
  return (
    <section className="mt-10">
      <h2>{title}</h2>
      <ItemList items={items} />
    </section>
  );
}

function ItemList({ items }: { items: readonly React.ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
