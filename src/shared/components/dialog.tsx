"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "./button";

const CloseDialog = createContext(() => {});

/** Closes the window this is in. For content that comes from elsewhere. */
export function useCloseDialog() {
  return useContext(CloseDialog);
}

type DialogProps = {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The part the cursor starts in, when it is not the first one. */
  startsIn?: RefObject<HTMLElement | null>;
  children: ReactNode;
};

/** A window over the page: from the bottom on a phone, centred on a computer. */
export function Dialog({
  title,
  open,
  onOpenChange,
  startsIn,
  children,
}: DialogProps) {
  const t = useTranslations("dialog");

  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 bg-ink/25 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Viewport className="fixed inset-0 flex items-end justify-center md:items-center md:p-4">
          <BaseDialog.Popup
            // A finger keeps the usual way, which doesn't open the keyboard.
            initialFocus={(openedBy) =>
              (openedBy !== "touch" &&
                startsIn?.current?.querySelector<HTMLElement>(
                  "input:not([type=hidden]), select, button, a",
                )) ||
              true
            }
            className={[
              "relative max-h-[90dvh] w-full overflow-y-auto rounded-t-xl bg-surface px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition duration-200",
              "data-ending-style:translate-y-full data-starting-style:translate-y-full",
              "md:max-w-md md:rounded-xl md:px-8 md:pt-8 md:data-ending-style:translate-y-2 md:data-ending-style:opacity-0 md:data-starting-style:translate-y-2 md:data-starting-style:opacity-0",
            ].join(" ")}
          >
            <BaseDialog.Title className="mb-5 pr-12 text-lg font-semibold">
              {title}
            </BaseDialog.Title>
            <CloseDialog value={() => onOpenChange(false)}>
              {children}
            </CloseDialog>
            {/* Last, so that opening the window puts the cursor on its content. */}
            <div className="absolute top-4 right-4 md:top-6 md:right-6">
              <Button
                look="plain"
                icon="close"
                iconOnly
                onClick={() => onOpenChange(false)}
              >
                {t("close")}
              </Button>
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
