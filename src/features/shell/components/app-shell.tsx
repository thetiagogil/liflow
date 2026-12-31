"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logOut } from "@/features/auth/actions/session";
import { findCurrentPage, type MenuModule } from "../domain/current-page";
import { AddWindow, type AddContent } from "./add-window";
import { Menus } from "./menus";

type AppShellProps = {
  modules: MenuModule[];
  personName: string;
  /** What the add window has in it. */
  addContent: AddContent[];
  children: ReactNode;
};

/** The frame around every page of the app: the menus and the page itself. */
export function AppShell({
  modules,
  personName,
  addContent,
  children,
}: AppShellProps) {
  const address = usePathname();
  // Pages of the same place in the menu, such as a list and one thing in it,
  // don't come in again.
  const current = findCurrentPage(modules, address);
  const place = current?.page.href ?? address.split("/")[1];

  return (
    <AddWindow contents={addContent} openModule={current?.module.name}>
      <Menus
        modules={modules}
        address={address}
        personName={personName}
        onLogOut={logOut}
      >
        <main className="flex min-w-0 flex-1 flex-col rounded-t-xl bg-surface px-5 pt-5 pb-8 md:my-2.5 md:mr-2.5 md:rounded-xl md:px-9 md:pb-9 md:shadow-sm">
          {/* Pages arrange themselves by the room they have here. */}
          <div
            key={place}
            className="@container flex grow animate-page flex-col"
          >
            {children}
          </div>
        </main>
      </Menus>
    </AddWindow>
  );
}
