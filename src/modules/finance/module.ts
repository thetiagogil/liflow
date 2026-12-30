import { getTranslations } from "next-intl/server";
import type { AppModule } from "@/shared/module";
import { showCents } from "@/shared/utils/money";
import { sumBalances } from "./accounts/domain/account";
import { readAccounts } from "./accounts/server/accounts";

export const finance: AppModule = {
  name: "finance.name",
  colour: "finance",
  icon: "wallet",
  pages: [
    { name: "finance.summary.title", icon: "summary", href: "/finance" },
    { name: "finance.accounts.title", icon: "bank", href: "/finance/accounts" },
  ],
  async loadHome() {
    const t = await getTranslations("finance.accounts");
    const accounts = await readAccounts();
    const hasOpen = accounts.some(({ isArchived }) => !isArchived);

    return {
      toLog: [],
      logged: [],
      next: [],
      line: hasOpen
        ? { value: showCents(sumBalances(accounts)), detail: t("total") }
        : { empty: t("none") },
    };
  },
};
