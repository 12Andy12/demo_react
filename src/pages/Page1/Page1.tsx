import { useIntlayer } from "react-intlayer";

export function Page1() {
  const tr = useIntlayer("page-1");

  return (
    <main className="flex-1">
      <h1>{tr.title}</h1>
    </main>
  );
}
