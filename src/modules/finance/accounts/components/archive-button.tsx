"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Button } from "@/shared/components/button";
import { archiveAccount } from "../actions/accounts";
import type { Account } from "../domain/account";

export function ArchiveButton({ account }: { account: Account }) {
  const t = useTranslations("finance.accounts");
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      look="soft"
      disabled={isPending}
      onClick={() =>
        startTransition(() => archiveAccount(account.id, !account.isArchived))
      }
    >
      {account.isArchived ? t("reopen") : t("archive")}
    </Button>
  );
}
