"use client";

import { Toast } from "@base-ui/react/toast";
import { useTranslations } from "next-intl";
import { noticeManager, runUndo, type NoticeData } from "../utils/notice";
import { Button } from "./button";

/** Long enough to read it and reach the button. */
const time = 8_000;

type NoticesProps = {
  /** Takes back a change that the database keeps. A server action. */
  undoChange: (id: string) => Promise<boolean>;
};

/**
 * Where every notice shows: on top of what it is in, the bar of a phone, or at
 * the bottom of a computer. It goes away by itself. See `showSaved` in utils/notice.ts.
 */
export function Notices({ undoChange }: NoticesProps) {
  const t = useTranslations("notice");

  return (
    <Toast.Provider toastManager={noticeManager} timeout={time} limit={1}>
      <Toast.Viewport
        aria-label={t("label")}
        className="pointer-events-none absolute inset-x-4 bottom-full flex justify-center pb-3 md:fixed md:bottom-8 md:left-60 md:pb-0"
      >
        <NoticeList undoChange={undoChange} />
      </Toast.Viewport>
    </Toast.Provider>
  );
}

function NoticeList({ undoChange }: NoticesProps) {
  const t = useTranslations("notice");
  const { toasts } = Toast.useToastManager<NoticeData>();

  return toasts.map(({ data, ...toast }) => (
    <Toast.Root
      key={toast.id}
      toast={{ ...toast, data }}
      // It is not a window: the page goes on below it.
      role="group"
      aria-modal={undefined}
      swipeDirection={["down", "left", "right"]}
      data-on-colour
      className={[
        "pointer-events-auto flex min-h-14 max-w-full flex-wrap items-center justify-center gap-x-5 rounded-lg bg-ink py-1.5 pr-1.5 pl-5 text-surface",
        "translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) transition duration-200",
        "data-ending-style:translate-y-4 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:opacity-0",
      ].join(" ")}
    >
      <Toast.Title render={<p />} className="min-w-0 py-2 pr-1">
        {data && t(data.kind)}
      </Toast.Title>
      {data?.undo && (
        <Button
          look="soft"
          onClick={() => data.undo && runUndo(data.undo, undoChange)}
        >
          {t("undo")}
        </Button>
      )}
    </Toast.Root>
  ));
}
