import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Card } from "@/shared/components/card";
import { Figure, Figures } from "@/shared/components/figure";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { EntryRow } from "../../entries/components/entry-row";
import { describeDay, type Entry } from "../../entries/domain/entry";
import { entriesHref } from "../../entries/domain/filters";
import type { Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { ArchiveButton } from "./archive-button";

type AccountPageProps = {
  account: Account;
  /** The button that compares it with the real one. */
  check?: ReactNode;
  /** What an investment won or lost since the start. */
  gainedCents: number;
  /** The newest ones. The rest is in Movimentos. */
  entries: Entry[];
};

/** One account: its balance, and what a person can do with it. */
export function AccountPage({
  account,
  check,
  gainedCents,
  entries,
}: AccountPageProps) {
  const t = useTranslations("finance.accounts");
  const tEntries = useTranslations("finance.entries");
  const kind = t(`kinds.${account.kind}`);
  const isInvestment = account.kind === "investment";

  return (
    <div>
      <PageHeader
        back={{ label: t("all"), href: "/finance/accounts" }}
        title={account.name}
        detail={account.isArchived ? t("archivedKind", { kind }) : kind}
        actions={
          <>
            <ArchiveButton account={account} />
            <AccountEditor account={account} />
            {check}
          </>
        }
      />
      <div className="grid gap-4">
        <Figures>
          <Figure
            name={t(isInvestment ? "worth" : "balance")}
            value={showCents(account.balanceCents)}
            detail={
              account.checkedOn
                ? t(isInvestment ? "valuedOn" : "checkedOn", {
                    day: showDay(account.checkedOn),
                  })
                : undefined
            }
          />
          {isInvestment && (
            <>
              <Figure
                name={t("putIn")}
                value={showCents(account.balanceCents - gainedCents)}
              />
              <Figure name={t("gained")} value={showChange(gainedCents)} />
            </>
          )}
        </Figures>
        <Card
          title={t("lastEntries")}
          href={
            entries.length > 0
              ? entriesHref({ account: account.id })
              : undefined
          }
        >
          {entries.length > 0 ? (
            <ul className="@container">
              {entries.map((entry) => (
                <EntryRow
                  key={entry.id}
                  entry={entry}
                  day={describeDay(entry.day, showDay(entry.day), tEntries)}
                  href={`/finance/entries/${entry.id}`}
                />
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t("noEntries")}</p>
          )}
        </Card>
      </div>
    </div>
  );
}
