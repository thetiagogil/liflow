"use client";

import { useState } from "react";
import { AddButton } from "@/features/shell/components/add-window";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";
import type { ModuleHome } from "@/shared/module";

/**
 * Something to log or confirm today, with its one button. What there is besides
 * it, such as "nothing to log", is in the window that the row opens.
 */
export function TaskRow({
  title,
  detail,
  action,
  skip,
}: ModuleHome["toLog"][number]) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow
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
          <form action={skip.run} onSubmit={() => setOpen(false)}>
            <FormActions>
              <Button type="submit" look="soft" size="large" wide>
                {skip.label}
              </Button>
            </FormActions>
          </form>
        </Dialog>
      )}
    </>
  );
}
