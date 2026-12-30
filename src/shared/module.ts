import type { useTranslations } from "next-intl";
import type { IconName } from "./components/icon";

/** The name of a text in pt.json, such as "finance.name". */
export type TextName = Parameters<ReturnType<typeof useTranslations<never>>>[0];

/** Each one is defined in globals.css. */
export type ModuleColour = "finance" | "body";

type ModulePage = {
  name: TextName;
  icon: IconName;
  href: string;
};

/** One line in a list on Início. The texts are already translated. */
export type HomeItem = {
  title: string;
  detail?: string;
  /** What stands at the end, such as an amount. */
  value?: string;
};

/** Something to log or confirm today, with the button that does it. */
type HomeTask = {
  title: string;
  detail?: string;
  action: { label: string; href: string };
};

/** What a module gives to Início. */
export type ModuleHome = {
  toLog: HomeTask[];
  logged: HomeItem[];
  next: HomeItem[];
  /** The module's own line: a number and what it means, or why it's empty. */
  line: { value: string; detail: string } | { empty: string };
};

/** What a module tells the app about itself. See docs/architecture.md. */
export type AppModule = {
  name: TextName;
  colour: ModuleColour;
  icon: IconName;
  /** Only pages that work. The first one opens with the module. */
  pages: [ModulePage, ...ModulePage[]];
  loadHome: () => Promise<ModuleHome>;
};
