import { AppShell } from "@/features/shell/components/app-shell";
import { modules } from "@/features/shell/domain/modules";
import { readMenu } from "@/features/shell/server/menu";
import { readPersonName } from "@/features/shell/server/person";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const [menu, personName] = await Promise.all([
    readMenu(modules),
    readPersonName(),
  ]);

  return (
    <AppShell
      modules={menu}
      personName={personName}
      addContent={modules.flatMap(({ name, AddContent }) =>
        AddContent ? [{ name, content: <AddContent /> }] : [],
      )}
    >
      {children}
    </AppShell>
  );
}
