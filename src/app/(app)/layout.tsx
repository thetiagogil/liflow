import { AppShell } from "@/features/shell/components/app-shell";
import { readMenu } from "@/features/shell/server/menu";
import { readModules } from "@/features/shell/server/modules";
import { readPersonName } from "@/features/shell/server/person";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const modules = await readModules();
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
