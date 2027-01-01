"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Dialog } from "@/shared/components/dialog";
import { Icon } from "@/shared/components/icon";
import { MenuLink, MenuList } from "@/shared/components/menu-link";
import { Notices } from "@/shared/components/notices";
import { PersonMenu } from "@/shared/components/person-menu";
import { AddButton } from "./add-window";
import { undoChange } from "../actions/undo";
import { commonPages } from "../domain/common-pages";
import {
  findCurrentPage,
  splitPages,
  type MenuModule,
} from "../domain/current-page";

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

  const mainPages: MenuModule["pages"] = [
    { name: "shell.home", icon: "home", href: "/" },
    ...commonPages,
  ];
  const mainLinks = (pages: MenuModule["pages"][number][]) =>
    pages.map(({ name, icon, href }) => ({
      href,
      icon,
      children: t(name),
      current:
        address === href
          ? ("page" as const)
          : href !== "/" && address.startsWith(`${href}/`)
            ? ("true" as const)
            : undefined,
    }));
  const moduleLinks = modules.map((module) => ({
    href: module.pages[0].href,
    icon: module.icon,
    children: t(module.name),
  }));
  const { inBar, inMore } = splitPages(shown?.pages ?? []);
  const pageLinks = (pages: MenuModule["pages"][number][]) =>
    pages.map((page) => ({
      href: page.href,
      icon: page.icon,
      children: t(page.name),
      current: page.href === current?.page.href ? ("page" as const) : undefined,
    }));
  const personMenu = (showName: boolean) => (
    <PersonMenu
      name={personName}
      label={t("shell.person", { name: personName })}
      showName={showName}
      items={[
        { label: t("account.title"), href: "/account" },
        { label: t("modules.title"), href: "/modules" },
        { label: t("auth.logOut"), onSelect: onLogOut },
      ]}
    />
  );

  return (
    <div
      data-open-module={open?.colour}
      // Windows open outside this, and stay above all of it.
      className="isolate flex min-h-dvh flex-col bg-surface md:flex-row md:bg-canvas md:transition-colors md:duration-300"
    >
      {/* Its first line is as high as the title of the page. */}
      <header className="sticky top-0 hidden h-dvh w-57 shrink-0 flex-col gap-2 overflow-x-hidden overflow-y-auto px-3 pt-3 pb-3 *:shrink-0 md:flex">
        <div className="-mx-3 grid grow content-start">
          <MenuPane isOpen={!open} side="start">
            <div className="px-3 pb-1">
              <p className="flex min-h-11 items-center px-4 text-xl font-semibold text-accent">
                {t("app.name")}
              </p>
              <nav aria-label={t("shell.mainMenu")} className="mt-2">
                <MenuList layout="row">
                  <Links layout="row" links={mainLinks(mainPages)} />
                  <li className="px-4 pt-4 pb-1 text-sm text-muted">
                    {t("shell.modules")}
                  </li>
                  <Links layout="row" links={moduleLinks} />
                </MenuList>
              </nav>
            </div>
          </MenuPane>
          <MenuPane isOpen={Boolean(open)} side="end">
            {shown && (
              <div data-module={shown.colour} className="px-3 pb-1">
                <Link
                  href="/"
                  className="flex min-h-11 items-center gap-3 rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:bg-surface/60"
                >
                  <Icon name="back" />
                  <span>
                    <span className="sr-only">{t("shell.back")}</span>
                    {t("app.name")}
                  </span>
                </Link>
                <p className="flex min-h-11 items-center px-4 text-xl font-semibold text-module">
                  {t(shown.name)}
                </p>
                <nav aria-label={t(shown.name)} className="mt-2">
                  <MenuList layout="row">
                    <Links layout="row" links={pageLinks(shown.pages)} />
                  </MenuList>
                </nav>
              </div>
            )}
          </MenuPane>
        </div>
        <AddButton icon="plus" wide>
          {t("shell.add")}
        </AddButton>
        {personMenu(true)}
      </header>

      <header className="flex items-center justify-between gap-3 bg-accent px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-surface md:hidden">
        {open ? (
          <Link
            href="/"
            className="-ml-1.5 flex min-h-11 items-center gap-1.5 text-lg font-semibold"
          >
            <Icon name="back" />
            <span className="sr-only">{t("shell.back")}</span>
            {t(open.name)}
          </Link>
        ) : (
          <p className="text-lg font-semibold">{t("app.name")}</p>
        )}
        {personMenu(false)}
      </header>

      {children}

      {/* A notice is always above the bar, which is taller with large text. */}
      <div data-bar className="sticky bottom-0 z-10">
        <Notices undoChange={undoChange} />
        <nav
          aria-label={open ? t(open.name) : t("shell.mainMenu")}
          className="relative border-t border-line bg-surface px-[8px] pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="grid items-center overflow-hidden">
            <MenuPane isOpen={!open} side="start">
              <Bar
                links={mainLinks(mainPages.filter(({ inMore }) => !inMore))}
                // The modules are always there, so it is never empty.
                more={{
                  name: t("shell.more"),
                  links: [
                    ...mainLinks(mainPages.filter(({ inMore }) => inMore)),
                    ...moduleLinks,
                  ],
                }}
              />
            </MenuPane>
            <MenuPane isOpen={Boolean(open)} side="end">
              <Bar
                links={pageLinks(inBar)}
                more={{ name: t("shell.more"), links: pageLinks(inMore) }}
              />
            </MenuPane>
          </div>
          {/* In the middle, between the places. */}
          <div className="absolute top-1/2 left-1/2 -translate-1/2">
            <AddButton icon="plus" iconOnly size="round">
              {t("shell.add")}
            </AddButton>
          </div>
        </nav>
      </div>
    </div>
  );
}

type PlaceLink = Omit<ComponentProps<typeof MenuLink>, "layout">;

function Links({
  links,
  layout,
}: {
  links: PlaceLink[];
  layout: "row" | "bar";
}) {
  return links.map((link) => (
    <MenuLink key={link.href ?? link.icon} {...link} layout={layout} />
  ));
}

/**
 * The places of a phone, on both sides of the round button. What has no room
 * is in a window, which the last place opens.
 */
function Bar({
  links,
  more,
}: {
  links: PlaceLink[];
  more: { name: string; links: PlaceLink[] };
}) {
  const [open, setOpen] = useState(false);
  const all: PlaceLink[] =
    more.links.length > 0
      ? [
          ...links,
          {
            icon: "more",
            children: more.name,
            onOpen: () => setOpen(true),
            current: more.links.some(({ current }) => current)
              ? "true"
              : undefined,
          },
        ]
      : links;
  const half = Math.ceil(all.length / 2);

  return (
    // The gap is as wide as the button, also with large text.
    <div className="flex items-center gap-[64px]">
      <MenuList layout="bar">
        <Links layout="bar" links={all.slice(0, half)} />
      </MenuList>
      <MenuList layout="bar">
        <Links layout="bar" links={all.slice(half)} />
      </MenuList>
      <Dialog title={more.name} open={open} onOpenChange={setOpen}>
        <MenuList layout="window">
          {more.links.map((link) => (
            <MenuLink
              key={link.href}
              {...link}
              layout="window"
              onOpen={() => setOpen(false)}
            />
          ))}
        </MenuList>
      </Dialog>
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
