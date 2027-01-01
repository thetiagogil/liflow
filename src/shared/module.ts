import type { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { IconName } from "./components/icon";

/** The name of a text in pt.json, such as "finance.name". */
export type TextName = Parameters<ReturnType<typeof useTranslations<never>>>[0];

/** Each one is defined in globals.css. */
export type ModuleColour = "finance" | "fitness" | "health";

type ModulePage = {
  name: TextName;
  icon: IconName;
  href: string;
  /** On a phone with no room for all, it goes in the window "Mais". */
  inMore?: true;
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
  /** Opens a page, or the add window when there is no address. */
  action: { label: string; href?: string };
  /**
   * Says there is nothing to log. Both are server actions, and give whether it
   * was saved.
   */
  skip?: {
    label: string;
    run: () => Promise<boolean>;
    undo: () => Promise<boolean>;
  };
};

/** Something planned for today, which is ticked right there. */
type HomePlanItem = {
  id: string;
  title: string;
  detail?: string;
  isDone: boolean;
  /** A server action. It gives whether it was saved. */
  tick: (isDone: boolean) => Promise<boolean>;
};

/** What a module gives to Início. */
export type ModuleHome = {
  /** What the person planned for today, done or not. */
  plan?: HomePlanItem[];
  toLog: HomeTask[];
  logged: HomeItem[];
  /** The day is such as "2026-12-30". */
  next: (HomeItem & { day: string })[];
  /** The module's own line: a number and what it means, or why it's empty. */
  line: { value: string; detail: string } | { empty: string };
};

/** Something with a date, for the calendar. The texts are already translated. */
export type DatedItem = HomeItem & {
  /** Such as "2026-12-30". */
  day: string;
  /** When it takes more than one day. */
  lastDay?: string;
  /** The page it opens. */
  href: string;
};

/** What a module asks in a window before it opens. Already translated. */
export type ModuleStart = { title: string; content: ReactNode };

/** What a module tells the app about itself. See docs/architecture.md. */
export type AppModule = {
  name: TextName;
  colour: ModuleColour;
  icon: IconName;
  /** Only pages that work. The first one opens with the module. */
  pages: [ModulePage, ...ModulePage[]];
  /** The addresses of pages this person turned off. Never the first one. */
  readHiddenPages?: () => Promise<string[]>;
  /** What it has to ask before its pages open, or null when it can open. */
  readStart?: () => Promise<ModuleStart | null>;
  loadHome: () => Promise<ModuleHome>;
  /** What it has between two days, for the calendar. */
  loadDates?: (firstDay: string, lastDay: string) => Promise<DatedItem[]>;
  /** What it gives as a file, on the page Conta. */
  files?: { name: TextName; detail: TextName; href: string }[];
  /** What it puts in the add window, which opens from every page. */
  AddContent?: () => Promise<ReactNode>;
  /** A card of its own on the page Conta, also when the module is off. */
  AccountCard?: (props: { on: ModuleColour[] }) => Promise<ReactNode>;
};
