import type { AppModule } from "@/shared/module";
import { AddEntryContent } from "./entries/components/add-entry-content";
import { loadDates } from "./calendar/server/dates";
import { loadHome } from "./home/server/home";

export const finance: AppModule = {
  name: "finance.name",
  colour: "finance",
  icon: "wallet",
  pages: [
    { name: "finance.summary.title", icon: "summary", href: "/finance" },
    { name: "finance.entries.title", icon: "list", href: "/finance/entries" },
    {
      name: "finance.lists.title",
      icon: "checklist",
      href: "/finance/lists",
      inMore: true,
    },
    { name: "finance.accounts.title", icon: "bank", href: "/finance/accounts" },
    {
      name: "finance.plan.title",
      icon: "repeat",
      href: "/finance/plan",
      inMore: true,
    },
  ],
  loadHome,
  loadDates,
  files: [
    {
      name: "finance.entries.csv.name",
      detail: "finance.entries.csv.detail",
      href: "/finance/entries/csv",
    },
  ],
  AddContent: AddEntryContent,
};
