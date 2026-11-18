import { useIntlayer } from "react-intlayer";

export function Page3() {
  const tr = useIntlayer("page-3");

  return (
    <main className="flex-1">
      <h1>{tr.title}</h1>
    </main>
  );
}
