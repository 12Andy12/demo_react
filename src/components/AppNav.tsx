import { cn } from "cn";
import { useIntlayer } from "react-intlayer";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

export const pages = [
  { id: "page-1" },
  { id: "page-2" },
  { id: "chat" },
  { id: "assistant" },
] as const;

export const ACCOUNT_PAGE = "account" as const;

export type PageId = (typeof pages)[number]["id"] | typeof ACCOUNT_PAGE;

type AppNavProps = {
  className?: string;
  page: PageId;
  onPageChange: (page: PageId) => void;
};

export function AppNav({className, page, onPageChange }: AppNavProps) {
  const pageContent = {
    "page-1": useIntlayer("page-1"),
    "page-2": useIntlayer("page-2"),
    chat: useIntlayer("chat"),
    assistant: useIntlayer("assistant"),
  };

  return (
    <NavigationMenu className={cn("max-w-full", className)}>
      <NavigationMenuList className="flex-wrap justify-start">
        {pages.map((item) => (
          <NavigationMenuItem key={item.id}>
            <NavigationMenuLink
              active={page === item.id}
              href={`#${item.id}`}
              className={cn(
                navigationMenuTriggerStyle(),
                "data-active:bg-transparent data-active:underline data-active:underline-offset-4 data-active:hover:bg-transparent",
              )}
              onClick={(event) => {
                event.preventDefault();
                onPageChange(item.id);
              }}
            >
              {pageContent[item.id].title}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
