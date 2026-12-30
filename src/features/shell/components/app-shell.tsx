"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logOut } from "@/features/auth/actions/session";
import type { MenuModule } from "../domain/current-page";
import { AddWindow } from "./add-window";
import { Menus } from "./menus";

type AppShellProps = {
  modules: MenuModule[];
  personName: string;
  /** What the add window has in it. */
  addContent: ReactNode;
  children: ReactNode;
};

/** The frame around every page of the app: the menus and the page itself. */
export function AppShell({
  modules,
  personName,
  addContent,
  children,
}: AppShellProps) {
  return (
    <AddWindow content={addContent}>
      <Menus
        modules={modules}
        address={usePathname()}
        personName={personName}
        onLogOut={logOut}
      >
        <main className="min-w-0 flex-1 px-5 pt-6 pb-28 md:px-10 md:py-10">
          {children}
        </main>
      </Menus>
    </AddWindow>
  );
}
