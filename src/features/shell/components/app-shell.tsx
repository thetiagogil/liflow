"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logOut } from "@/features/auth/actions/session";
import { findCurrentPage, type MenuModule } from "../domain/current-page";
import { AddWindow, type AddContent } from "./add-window";
import { Menus } from "./menus";
import { StartWindow, type Start } from "./start-window";

type AppShellProps = {
  modules: MenuModule[];
  /** What a module asks before it opens. */
  starts: Start[];
  personName: string;
  /** What the add window has in it. */
  addContent: AddContent[];
  children: ReactNode;
};

/** The frame around every page of the app: the menus and the page itself. */
export function AppShell({
  modules,
  starts,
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
    <StartWindow starts={starts}>
      <AddWindow contents={addContent} openModule={current?.module.name}>
        <Menus
          modules={modules}
          address={address}
          personName={personName}
          onLogOut={logOut}
        >
          <main className="flex min-w-0 flex-1 flex-col bg-surface px-4 pt-6 pb-8 md:my-3 md:mr-3 md:rounded-xl md:p-3 md:has-[[data-narrow]]:mx-auto md:has-[[data-narrow]]:max-w-220 md:has-[[data-narrow]]:self-start">
            {/* Pages arrange themselves by the room they have here. A page with
                little on it makes the sheet narrow: see `PageHeader`. */}
            <div key={place} className="@container flex grow page-in flex-col">
              {children}
            </div>
          </main>
        </Menus>
      </AddWindow>
    </StartWindow>
  );
}
