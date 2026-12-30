"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Icon } from "@/shared/components/icon";
import { MenuLink, MenuList } from "@/shared/components/menu-link";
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

/**
 * One menu that is either the one of the whole app or the one of a module. A
 * sidebar on a computer. A row on top and a bar below on a phone.
 */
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

  // The menu of a module stays drawn while it slides away.
  const [lastName, setLastName] = useState(open?.name);
  if (open && open.name !== lastName) setLastName(open.name);
  const shown = open ?? modules.find(({ name }) => name === lastName);

  const commonLinks = (layout: "row" | "bar") => (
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
    </>
  );
  const moduleLinks = (layout: "row" | "bar") =>
    modules.map((module) => (
      <MenuLink
        key={module.name}
        href={module.pages[0].href}
        icon={module.icon}
        layout={layout}
      >
        {t(module.name)}
      </MenuLink>
    ));
  const pageLinks = (layout: "row" | "bar") =>
    shown?.pages.map((page) => (
      <MenuLink
        key={page.href}
        href={page.href}
        icon={page.icon}
        layout={layout}
        current={page.href === current?.page.href ? "page" : undefined}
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
    <div
      data-open-module={open?.colour}
      // Windows open outside this, and stay above all of it.
      className="isolate flex min-h-dvh flex-col bg-canvas transition-colors duration-300 md:flex-row"
    >
      {/* Its first line is as high as the title of the page. */}
      <header className="sticky top-0 hidden h-dvh w-59 shrink-0 flex-col gap-2 overflow-x-hidden overflow-y-auto px-3.5 pt-7.5 pb-2.5 *:shrink-0 md:flex">
        <div className="-mx-3.5 grid grow content-start">
          <MenuPane isOpen={!open} side="start">
            <div className="px-3.5 pb-1">
              <p className="flex min-h-11 items-center px-3 text-lg font-semibold text-accent">
                {t("app.name")}
              </p>
              <nav aria-label={t("shell.mainMenu")} className="mt-2">
                <MenuList layout="row">
                  {commonLinks("row")}
                  <li className="px-3 pt-4 pb-1 text-sm text-muted">
                    {t("shell.modules")}
                  </li>
                  {moduleLinks("row")}
                </MenuList>
              </nav>
            </div>
          </MenuPane>
          <MenuPane isOpen={Boolean(open)} side="end">
            {shown && (
              <div data-module={shown.colour} className="px-3.5 pb-1">
                <Link
                  href="/"
                  className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted transition-colors hover:bg-surface/60"
                >
                  <Icon name="back" />
                  <span>
                    <span className="sr-only">{t("shell.back")}</span>
                    {t("app.name")}
                  </span>
                </Link>
                <p className="mt-2 flex min-h-11 items-center gap-3 px-3 text-lg font-semibold text-module">
                  {/* In the middle of the column of icons below. */}
                  <span className="-mx-1.5 flex size-8 items-center justify-center rounded-md bg-module text-surface">
                    <Icon name={shown.icon} />
                  </span>
                  {t(shown.name)}
                </p>
                <nav aria-label={t(shown.name)} className="mt-2">
                  <MenuList layout="row">{pageLinks("row")}</MenuList>
                </nav>
              </div>
            )}
          </MenuPane>
        </div>
        <AddButton look="outline" icon="plus" wide>
          {t("shell.add")}
        </AddButton>
        {personMenu(true)}
      </header>

      <header className="flex items-center justify-between gap-3 px-5 py-1.5 md:hidden">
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
        className="sticky bottom-0 z-10 flex items-center gap-1.5 border-t border-line bg-surface px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="grid min-w-0 flex-1 items-center overflow-hidden">
          <MenuPane isOpen={!open} side="start">
            <MenuList layout="bar">
              {commonLinks("bar")}
              {moduleLinks("bar")}
            </MenuList>
          </MenuPane>
          <MenuPane isOpen={Boolean(open)} side="end">
            <MenuList layout="bar">{pageLinks("bar")}</MenuList>
          </MenuPane>
        </div>
        <AddButton icon="plus" iconOnly>
          {t("shell.add")}
        </AddButton>
      </nav>
    </div>
  );
}

/** One of two menus in the same place. The closed one waits at its side. */
function MenuPane({
  isOpen,
  side,
  children,
}: {
  isOpen: boolean;
  side: "start" | "end";
  children: ReactNode;
}) {
  const closed =
    side === "start"
      ? "invisible -translate-x-full opacity-0"
      : "invisible translate-x-full opacity-0";

  return (
    <div
      inert={!isOpen}
      className={`col-start-1 row-start-1 min-w-0 transition-[translate,opacity,visibility] duration-300 ease-out ${isOpen ? "" : closed}`}
    >
      {children}
    </div>
  );
}
