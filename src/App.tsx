import { useEffect, useState } from "react";
import { ACCOUNT_PAGE, AppNav, pages, type PageId } from "@/components/AppNav";
import { CookieNotice } from "@/components/CookieNotice";
import { HeaderAuth } from "@/components/HeaderAuth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { AuthMode } from "@/lib/auth";
import { AccountPage } from "@/pages/AccountPage/AccountPage";
import { AssistantPage } from "@/pages/AssistantPage/AssistantPage";
import { ChatPage } from "@/pages/ChatPage/ChatPage";
import { EmailConfirmPage } from "@/pages/EmailConfirmPage/EmailConfirmPage";
import { Page1 } from "@/pages/Page1/Page1";
import { Coins } from "@/pages/Page2/Page2";
import "./App.css";

const PAGE_STORAGE_KEY = "active-page";
const DEFAULT_PAGE: PageId = "page-1";
const EMAIL_CONFIRM_PATH = "/email/confirm";

const pageComponents = {
  "page-1": Page1,
  "page-2": Coins,
  chat: ChatPage,
  assistant: AssistantPage,
} as const;

function isPageId(value: string | null): value is PageId {
  return value === ACCOUNT_PAGE || pages.some((item) => item.id === value);
}

function readStoredPage(): PageId {
  const stored = sessionStorage.getItem(PAGE_STORAGE_KEY);
  if (stored === "page-3") return ACCOUNT_PAGE;
  return isPageId(stored) ? stored : DEFAULT_PAGE;
}

function App() {
  if (window.location.pathname === EMAIL_CONFIRM_PATH) {
    return (
      <>
        <EmailConfirmPage />
        <CookieNotice />
      </>
    );
  }
  return (
    <>
      <Site />
      <CookieNotice />
    </>
  );
}

function Site() {
  const [page, setPage] = useState<PageId>(readStoredPage);
  const [authMode, setAuthMode] = useState<AuthMode>("login");

  useEffect(() => {
    sessionStorage.setItem(PAGE_STORAGE_KEY, page);
  }, [page]);

  const openAccount = (mode: AuthMode) => {
    setAuthMode(mode);
    setPage(ACCOUNT_PAGE);
  };

  return (
    <>
      <header className="app-toolbar">
        <AppNav className="app-toolbar-nav  mx-auto my-auto" page={page} onPageChange={setPage} />
        <div className="app-toolbar-actions">
          <ThemeToggle />
          <LanguageSwitcher />
          <HeaderAuth
            onSignIn={() => openAccount("login")}
            onSignUp={() => openAccount("register")}
            onOpenAccount={() => openAccount("login")}
          />
        </div>
      </header>
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        {page === ACCOUNT_PAGE ? (
          <AccountPage mode={authMode} onModeChange={setAuthMode} />
        ) : (
          <AppPage page={page} />
        )}
      </div>
    </>
  );
}

function AppPage({ page }: { page: Exclude<PageId, typeof ACCOUNT_PAGE> }) {
  const Page = pageComponents[page];
  return <Page />;
}

export default App;
