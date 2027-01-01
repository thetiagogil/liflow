"use client";

import { useState, useTransition } from "react";
import { AddButton } from "@/features/shell/components/add-window";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";
import { Tile } from "@/shared/components/tile";
import type { AppModule, ModuleHome } from "@/shared/module";
import { saveWithNotice } from "@/shared/utils/notice";

type TaskRowProps = ModuleHome["toLog"][number] & {
  /** Where it comes from. */
  module: Pick<AppModule, "colour" | "icon">;
};

/**
 * Something to log or confirm today, with its one button. What there is besides
 * it, such as "nothing to log", is in the window that the row opens.
 */
export function TaskRow({ title, detail, action, skip, module }: TaskRowProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <ListRow
        picture={
          <span data-module={module.colour}>
            <Tile icon={module.icon} colour="module" />
          </span>
        }
        title={title}
        detail={detail}
        onOpen={skip && (() => setOpen(true))}
        action={
          action.href ? (
            <Button look="soft" href={action.href}>
              {action.label}
            </Button>
          ) : (
            <AddButton look="soft">{action.label}</AddButton>
          )
        }
      />
      {skip && (
        <Dialog title={title} open={open} onOpenChange={setOpen}>
          {detail && <p className="mb-5 text-muted">{detail}</p>}
          <FormActions>
            <Button
              look="soft"
              size="large"
              wide
              disabled={isPending}
              onClick={() => {
                setOpen(false);
                startTransition(() => saveWithNotice(skip.run, skip.undo));
              }}
            >
              {skip.label}
            </Button>
          </FormActions>
        </Dialog>
      )}
    </>
  );
}
