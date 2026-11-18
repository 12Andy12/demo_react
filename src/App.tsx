import { useEffect, useState } from "react";
import { AppNav, pages, type PageId } from "@/components/AppNav";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Page1 } from "@/pages/Page1/Page1";
import { Page2 } from "@/pages/Page2/Page2";
import { Page3 } from "@/pages/Page3/Page3";
import "./App.css";

const PAGE_STORAGE_KEY = "active-page";
const DEFAULT_PAGE: PageId = "page-1";

const pageComponents = {
  "page-1": Page1,
  "page-2": Page2,
  "page-3": Page3,
} as const;

function isPageId(value: string | null): value is PageId {
  return pages.some((item) => item.id === value);
}

function readStoredPage(): PageId {
  const stored = sessionStorage.getItem(PAGE_STORAGE_KEY);
  return isPageId(stored) ? stored : DEFAULT_PAGE;
}

function App() {
  const [page, setPage] = useState<PageId>(readStoredPage);

  useEffect(() => {
    sessionStorage.setItem(PAGE_STORAGE_KEY, page);
  }, [page]);

  const Page = pageComponents[page];

  return (
    <>
      <header className="app-toolbar">
        <AppNav className="app-toolbar-nav  mx-auto my-auto" page={page} onPageChange={setPage} />
        <div className="app-toolbar-actions">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </header>
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        <Page />
      </div>
    </>
  );
}

export default App;
