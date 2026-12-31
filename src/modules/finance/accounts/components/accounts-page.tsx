import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { ShareBar } from "@/shared/components/share-bar";
import { Tile } from "@/shared/components/tile";
import { showShortDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import {
  describeDay,
  describeEntry,
  type Entry,
} from "../../entries/domain/entry";
import { accountLooks, sumBalances, type Account } from "../domain/account";
import { AccountEditor } from "./account-editor";
import { AccountList } from "./account-list";

type AccountsPageProps = {
  accounts: Account[];
  /** The last entries of each account, by its id. */
  lastEntries: Map<string, Entry[]>;
};

/** Contas: where is my money? */
export function AccountsPage({ accounts, lastEntries }: AccountsPageProps) {
  const t = useTranslations("finance.accounts");
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const archived = accounts.filter(({ isArchived }) => isArchived);
  const parts = open.filter(({ balanceCents }) => balanceCents > 0);

  return (
    <div>
      <PageHeader title={t("title")} actions={<AccountEditor />} />
      <div className="grid gap-4">
        {open.length > 0 ? (
          <>
            <Card title={t("allTogether")} tone="finance">
              <p className="mb-3 text-2xl font-semibold wrap-anywhere">
                {showCents(sumBalances(open))}
              </p>
              {parts.length > 1 && (
                <ShareBar
                  parts={parts.map(({ kind, balanceCents }) => ({
                    size: balanceCents,
                    colour: accountLooks[kind].colour,
                  }))}
                />
              )}
            </Card>
            <CardGrid layout="many">
              {open.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  entries={lastEntries.get(account.id) ?? []}
                />
              ))}
            </CardGrid>
          </>
        ) : (
          <EmptyMessage
            boxed
            title={t("emptyTitle")}
            detail={t("emptyDetail")}
          />
        )}
        {archived.length > 0 && (
          <Card title={t("archived")}>
            <AccountList accounts={archived} />
          </Card>
        )}
      </div>
    </div>
  );
}

/** What an account has, and what happened in it last. The whole card opens it. */
function AccountCard({
  account: { id, name, kind, balanceCents },
  entries,
}: {
  account: Account;
  entries: Entry[];
}) {
  const t = useTranslations("finance.accounts");
  const tEntries = useTranslations("finance.entries");

  return (
    <Card title={name} href={`/finance/accounts/${id}`} opensWhole>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xl font-semibold wrap-anywhere">
            {showCents(balanceCents)}
          </p>
          <p className="text-sm text-muted">{t(`kinds.${kind}`)}</p>
        </div>
        <Tile {...accountLooks[kind]} />
      </div>
      {entries.length > 0 ? (
        <ul className="mt-3 border-t border-line">
          {entries.map((entry) => (
            <ListRow
              key={entry.id}
              title={describeEntry(entry, tEntries).title}
              detail={describeDay(entry.day, showShortDay(entry.day), tEntries)}
              value={describeEntry(entry, tEntries).value}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
          {t("noEntries")}
        </p>
      )}
    </Card>
  );
}
