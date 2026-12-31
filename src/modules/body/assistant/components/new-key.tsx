"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { TextField } from "@/shared/components/text-field";

/** The key, the only time it is shown, and where to put it. */
export function NewKey({ value }: { value: string }) {
  const t = useTranslations("body.assistant");

  return (
    <div className="flex flex-col gap-5">
      <p>{t("once")}</p>
      <CopyField
        label={t("address")}
        value={new URL("/mcp", window.location.origin).href}
      />
      <CopyField label={t("key")} value={value} />
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-muted">
        <li>{t("steps.open")}</li>
        <li>{t("steps.address")}</li>
        <li>{t("steps.key")}</li>
      </ol>
    </div>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  const t = useTranslations("body.assistant");
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
  }

  return (
    <TextField
      label={label}
      value={value}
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
