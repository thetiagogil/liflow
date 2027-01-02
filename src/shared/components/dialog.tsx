"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  startTransition,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { deleteWithNotice } from "../utils/notice";
import { Button } from "./button";
import { DialogContext, type Removal } from "./dialog-context";
import { Question } from "./question";

type DialogProps = {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The part the cursor starts in, when it is not the first one. */
  startsIn?: RefObject<HTMLElement | null>;
  /** What its red button does. The button is in the `FormActions` inside. */
  removal?: Removal;
  children: ReactNode;
};

/**
 * A window over the page: from the bottom on a phone, centred on a computer.
 * Its title and the buttons of its form stay in sight while the rest scrolls.
 */
export function Dialog({
  title,
  open,
  onOpenChange,
  startsIn,
  removal,
  children,
}: DialogProps) {
  const t = useTranslations("dialog");
  const [isAsking, setIsAsking] = useState(false);
  // Where the cursor was before the question, to go back to it.
  const asker = useRef<Element>(null);
  const question =
    open && isAsking && removal && "title" in removal ? removal : undefined;

  // The next time, it starts on the form again.
  if (!open && isAsking) setIsAsking(false);

  useEffect(() => {
    if (isAsking || !(asker.current instanceof HTMLElement)) return;
    asker.current.focus();
    asker.current = null;
  }, [isAsking]);

  function remove() {
    if (removal && "onDelete" in removal) {
      onOpenChange(false);
      return startTransition(() => deleteWithNotice(removal.onDelete));
    }
    asker.current = document.activeElement;
    setIsAsking(true);
  }

  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next) => {
        // From the question, the first step out is back to the form.
        if (!next && question) setIsAsking(false);
        else onOpenChange(next);
      }}
    >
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
              "relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-xl bg-surface transition duration-200",
              "[--window-end:max(1.5rem,env(safe-area-inset-bottom))] [--window-side:1.5rem] md:[--window-end:2rem] md:[--window-side:2rem]",
              "data-ending-style:translate-y-full data-starting-style:translate-y-full",
              "md:max-w-150 md:rounded-xl md:data-ending-style:translate-y-2 md:data-ending-style:opacity-0 md:data-starting-style:translate-y-2 md:data-starting-style:opacity-0",
            ].join(" ")}
          >
            <BaseDialog.Title
              className={`shrink-0 pt-7 pb-2 text-lg font-semibold md:pt-8 ${question ? "pr-(--window-side) pl-18 md:pl-20" : "pr-18 pl-(--window-side)"}`}
            >
              {question?.title ?? title}
            </BaseDialog.Title>
            <DialogContext
              value={{ close: () => onOpenChange(false), removal, remove }}
            >
              <div
                // It keeps what was typed while the question is open.
                hidden={Boolean(question)}
                className={[
                  // No bar: it would run beside the buttons. The soft edges say
                  // that there is more, and nothing moves past the end.
                  "min-h-0 [scrollbar-width:none] overflow-y-auto overscroll-none px-(--window-side) pt-4 pb-(--window-end)",
                  // What gets the cursor never ends up behind the edges.
                  "scroll-pt-12 scroll-pb-28",
                ].join(" ")}
              >
                {/* Over the empty space of the top, so it covers nothing until it scrolls. */}
                <div
                  data-window-edge
                  aria-hidden="true"
                  className="pointer-events-none sticky -top-4 z-1 -mx-(--window-side) -mt-4 h-4 bg-linear-to-b from-surface"
                />
                {children}
              </div>
            </DialogContext>
            {question && (
              <div className="min-h-0 overflow-y-auto px-(--window-side) pt-4 pb-(--window-end)">
                <Question
                  detail={question.detail}
                  yes={question.label}
                  onConfirm={question.onConfirm}
                  onCancel={() => setIsAsking(false)}
                />
              </div>
            )}
            {/* Last, so that opening the window puts the cursor on its content. */}
            <div
              className={`absolute top-4 md:top-5 ${question ? "left-4 md:left-5" : "right-4 md:right-5"}`}
            >
              {question ? (
                <Button
                  look="soft"
                  icon="back"
                  iconOnly
                  onClick={() => setIsAsking(false)}
                >
                  {t("back")}
                </Button>
              ) : (
                <Button
                  look="soft"
                  icon="close"
                  iconOnly
                  onClick={() => onOpenChange(false)}
                >
                  {t("close")}
                </Button>
              )}
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
