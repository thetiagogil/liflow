import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Icon } from "@/shared/components/icon";
import { MenuLink } from "@/shared/components/menu-link";
import { PersonMenu } from "@/shared/components/person-menu";
import { AddButton } from "./add-window";
import { commonPages } from "../domain/common-pages";
import { findCurrentPage, type MenuModule } from "../domain/current-page";

type MenusProps = {
  modules: MenuModule[];
  address: string;
  personName: string;
  onLogOut: () => void;
  /** The page, between the menus. */
  children: ReactNode;
};

/** Two sidebars on a computer. A row on top and a bar below on a phone. */
export function Menus({
  modules,
  address,
  personName,
  onLogOut,
  children,
}: MenusProps) {
  const t = useTranslations();
  const current = findCurrentPage(modules, address);
  const open = current?.module;

  const mainLinks = (layout: "row" | "icon" | "bar") => (
    <>
      <MenuLink
        href="/"
        icon="home"
        layout={layout}
        current={address === "/" ? "page" : undefined}
      >
        {t("shell.home")}
      </MenuLink>
      {commonPages.map(({ name, icon, href }) => (
        <MenuLink
          key={href}
          href={href}
          icon={icon}
          layout={layout}
          current={
            address === href
              ? "page"
              : address.startsWith(`${href}/`)
                ? "true"
                : undefined
          }
        >
          {t(name)}
        </MenuLink>
      ))}
      {modules.map((module) => (
        <MenuLink
          key={module.name}
          href={module.pages[0].href}
          icon={module.icon}
          layout={layout}
          current={module === open ? "true" : undefined}
        >
          {t(module.name)}
        </MenuLink>
      ))}
    </>
  );
  const pageLinks = (layout: "row" | "bar") =>
    open?.pages.map((page) => (
      <MenuLink
        key={page.href}
        href={page.href}
        icon={page.icon}
        layout={layout}
        current={page === current?.page ? "page" : undefined}
      >
        {t(page.name)}
      </MenuLink>
    ));
  const personMenu = (showName: boolean) => (
    <PersonMenu
      name={personName}
      label={t("shell.person", { name: personName })}
      showName={showName}
      items={[
        { label: t("account.title"), href: "/account" },
        { label: t("auth.logOut"), onSelect: onLogOut },
      ]}
    />
  );

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <header className="sticky top-0 hidden h-dvh shrink-0 md:flex">
        <div
          className={`flex flex-col gap-4 overflow-y-auto border-r border-line py-5 ${open ? "w-17 px-2.75" : "w-56 px-3"}`}
        >
          <p
            className={`font-semibold text-accent ${open ? "text-center text-sm leading-6.5" : "px-3 text-lg"}`}
          >
            {t("app.name")}
          </p>
          <AddButton icon="plus" iconOnly={Boolean(open)} wide={!open}>
            {t("shell.add")}
          </AddButton>
          <nav aria-label={t("shell.mainMenu")}>
            <ul className="flex flex-col gap-1">
              {mainLinks(open ? "icon" : "row")}
            </ul>
          </nav>
          <div className="mt-auto">{personMenu(!open)}</div>
        </div>
        {open && (
          <div className="flex w-56 flex-col gap-4 overflow-y-auto border-r border-line px-3 py-5">
            <p
              data-module={open.colour}
              className="px-3 text-lg font-semibold text-module"
            >
              {t(open.name)}
            </p>
            <nav aria-label={t(open.name)}>
              <ul className="flex flex-col gap-1">{pageLinks("row")}</ul>
            </nav>
          </div>
        )}
      </header>

      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-1.5 md:hidden">
        {open ? (
          <Link
            href="/"
            data-module={open.colour}
            className="-ml-1.5 flex min-h-11 items-center gap-1.5 text-lg font-semibold text-module"
          >
            <Icon name="back" />
            <span className="sr-only">{t("shell.back")}</span>
            {t(open.name)}
          </Link>
        ) : (
          <p className="text-lg font-semibold text-accent">{t("app.name")}</p>
        )}
        {personMenu(false)}
      </header>

      {children}

      <nav
        aria-label={open ? t(open.name) : t("shell.mainMenu")}
        className="sticky bottom-0 border-t border-line bg-surface px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:hidden"
      >
        {/* With large text, it takes more lines. */}
        <ul className="flex flex-wrap items-center gap-0.5">
          {open ? pageLinks("bar") : mainLinks("bar")}
          <li className="ml-1 flex">
            <AddButton icon="plus" iconOnly>
              {t("shell.add")}
            </AddButton>
          </li>
        </ul>
      </nav>
    </div>
  );
}
