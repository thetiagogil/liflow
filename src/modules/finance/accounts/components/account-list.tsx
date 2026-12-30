import { useTranslations } from "next-intl";
import { ListRow } from "@/shared/components/list-row";
import { Tile } from "@/shared/components/tile";
import { showCents } from "@/shared/utils/money";
import { accountLooks, type Account } from "../domain/account";

/** Accounts with their balance. Each one opens its own page. */
export function AccountList({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("finance.accounts");

  return (
    <ul>
      {accounts.map(({ id, name, kind, balanceCents }) => (
        <ListRow
          key={id}
          picture={<Tile {...accountLooks[kind]} />}
          title={name}
          detail={t(`kinds.${kind}`)}
          value={showCents(balanceCents)}
          href={`/finance/accounts/${id}`}
        />
      ))}
    </ul>
  );
}
