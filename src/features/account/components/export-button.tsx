"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import type { AppModule } from "@/shared/module";

type ExportButtonProps = {
  /** What each module gives as a file of its own. */
  files: NonNullable<AppModule["files"]>;
};

/** Asks what to export: everything, or the file of one module. */
export function ExportButton({ files }: ExportButtonProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const choices = [
    {
      name: "account.exportAll",
      detail: "account.exportAllDetail",
      href: "/account/export",
    } as const,
    ...files,
  ];
  const [chosen, setChosen] = useState(choices[0]!);

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {t("account.exportStart")}
      </Button>
      <Dialog
        title={t("account.exportTitle")}
        open={open}
        onOpenChange={setOpen}
      >
        <div className="flex flex-col gap-5">
          <ChoiceField
            label={t("account.exportTitle")}
            name="file"
            options={choices.map(({ name, href }) => ({
              value: href,
              label: t(name),
            }))}
            value={chosen.href}
            onValueChange={(value) =>
              setChosen(choices.find(({ href }) => href === value)!)
            }
          />
          <p className="text-muted">{t(chosen.detail)}</p>
          <FormActions>
            <Button size="large" wide href={chosen.href} download>
              {t("account.exportStart")}
            </Button>
          </FormActions>
        </div>
      </Dialog>
    </>
  );
}
