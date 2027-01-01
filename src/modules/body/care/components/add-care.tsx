"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import type { CareKind } from "../domain/care";
import { CareForm } from "./care-form";

/** The button that adds an appointment or a vaccine, and its window. */
export function AddCare({ kind }: { kind: CareKind }) {
  const t = useTranslations("body.care");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t(`${kind}.add`)} open={open} onOpenChange={setOpen}>
        <CareForm kind={kind} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
