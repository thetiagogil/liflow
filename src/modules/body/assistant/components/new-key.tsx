"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { FormActions } from "@/shared/components/form-actions";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";

type NewKeyProps = { value: string; onDone: () => void };

/** How to add Liflow to Claude, with the key, the only time it is shown. */
export function NewKey({ value, onDone }: NewKeyProps) {
  const t = useTranslations("body.assistant");

  return (
    <div className="flex flex-col gap-6">
      <ol className="flex list-decimal flex-col gap-5 pl-5 marker:font-medium marker:text-accent">
        <li>
          <p>{t("steps.open")}</p>
          <TextLink href="https://claude.ai/customize/connectors" newTab>
            {t("steps.openLink")}
          </TextLink>
        </li>
        <li>
          <p className="mb-2">{t("steps.address")}</p>
          <CopyField
            label={t("address")}
            value={new URL("/mcp", window.location.origin).href}
          />
        </li>
        <li>
          <p className="mb-2">{t("steps.key")}</p>
          <CopyField label={t("key")} value={value} hint={t("once")} />
        </li>
      </ol>
      <FormActions>
        <Button size="large" wide onClick={onDone}>
          {t("finish")}
        </Button>
      </FormActions>
    </div>
  );
}

type CopyFieldProps = { label: string; value: string; hint?: string };

function CopyField({ label, value, hint }: CopyFieldProps) {
  const t = useTranslations("body.assistant");
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
  }

  return (
    <TextField
      label={label}
      hideLabel
      layout="above"
      value={value}
      hint={hint}
      readOnly
      button={
        <Button
          look="plain"
          icon={isCopied ? "check" : "copy"}
          iconOnly
          onClick={copy}
        >
          {t(isCopied ? "copied" : "copy", { what: label })}
        </Button>
      }
    />
  );
}
