"use client";

import { useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";

const OpenAddWindow = createContext(() => {});

type AddWindowProps = {
  /** What the modules put in the window. */
  content: ReactNode;
  children: ReactNode;
};

/** The one window that adds things. Every `AddButton` inside opens it. */
export function AddWindow({ content, children }: AddWindowProps) {
  const t = useTranslations("shell");
  const [open, setOpen] = useState(false);

  return (
    <OpenAddWindow value={() => setOpen(true)}>
      {children}
      <Dialog title={t("add")} open={open} onOpenChange={setOpen}>
        {content}
      </Dialog>
    </OpenAddWindow>
  );
}

/** Opens the add window, from a menu or from something still to log. */
export function AddButton(
  props: Pick<
    ComponentProps<typeof Button>,
    "children" | "icon" | "iconOnly" | "look" | "wide"
  >,
) {
  return <Button {...props} onClick={useContext(OpenAddWindow)} />;
}
