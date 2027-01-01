"use client";

import { useState, type ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";

type SpentRowProps = Pick<
  ComponentProps<typeof ListRow>,
  "detail" | "isWrong" | "picture" | "title"
> & {
  value: string;
  /** The limit and the months before, one in each line. */
  more: string[];
  /** Movimentos, with only the ones of this row. */
  href: string;
};

/** What was spent in a category. What to compare it with is in its window. */
export function SpentRow({ more, href, ...row }: SpentRowProps) {
  const t = useTranslations("finance.entries");
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow {...row} onOpen={() => setOpen(true)} />
      <Dialog
        title={`${row.title}: ${row.value}`}
        open={open}
        onOpenChange={setOpen}
      >
        {more.map((line) => (
          <p key={line} className="mb-2 text-muted">
            {line}
          </p>
        ))}
        <div className="mt-5">
          <FormActions>
            {" "}
            <Button look="soft" size="large" wide href={href}>
              {t("showResults")}
            </Button>
          </FormActions>
        </div>
      </Dialog>
    </>
  );
}
