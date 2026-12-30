import { getTranslations } from "next-intl/server";
import type { AppModule } from "@/shared/module";

export const finance: AppModule = {
  name: "finance.name",
  colour: "finance",
  icon: "wallet",
  pages: [{ name: "finance.summary", icon: "summary", href: "/finance" }],
  async loadHome() {
    const t = await getTranslations("finance");

    return {
      toLog: [],
      logged: [],
      next: [],
      line: { empty: t("noAccounts") },
    };
  },
};
