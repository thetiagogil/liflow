import { AccountPage } from "@/features/account/components/account-page";
import { readEmail } from "@/features/account/server/account";
import { modules } from "@/features/shell/domain/modules";
import { readModules } from "@/features/shell/server/modules";

export default async function AccountRoute() {
  const on = (await readModules()).map(({ colour }) => colour);

  return (
    <AccountPage
      email={await readEmail()}
      files={modules.flatMap(({ files }) => files ?? [])}
    >
      {modules.map(
        ({ name, AccountCard }) =>
          AccountCard && <AccountCard key={name} on={on} />,
      )}
    </AccountPage>
  );
}
