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
      <PageHeader
        title={t("title")}
        answer={
          open.length > 0
            ? { name: t("allTogether"), value: showCents(sumBalances(open)) }
            : undefined
        }
        actions={<AccountEditor />}
      />
      <div className="grid gap-5 *:min-w-0">
        {open.length > 0 ? (
          <>
            {parts.length > 1 && (
              <ShareBar
                parts={parts.map(({ kind, balanceCents }) => ({
                  size: balanceCents,
                  colour: accountLooks[kind].colour,
                }))}
              />
            )}
            <CardGrid>
              {open.map((account) => (
                <AccountBlock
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

/**
 * What an account has. With room, also what happened in it last, which is on
 * its own page too.
 */
function AccountBlock({
  account,
  entries,
}: {
  account: Account;
  entries: Entry[];
}) {
  const t = useTranslations("finance.accounts");
  const tEntries = useTranslations("finance.entries");

  return (
    <Card
      title={account.name}
      about={{
        picture: <Tile {...accountLooks[account.kind]} />,
        detail: t(`kinds.${account.kind}`),
      }}
      value={showCents(account.balanceCents)}
      href={`/finance/accounts/${account.id}`}
      opensWhole
      isShortOnPhone
    >
      {entries.length > 0 ? (
        <ul>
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
        <p className="text-sm text-muted">{t("noEntries")}</p>
      )}
    </Card>
  );
}
