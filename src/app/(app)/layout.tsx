import { AppShell } from "@/features/shell/components/app-shell";
import { readMenu, readStarts } from "@/features/shell/server/menu";
import { readModules } from "@/features/shell/server/modules";
import { readPersonName } from "@/features/shell/server/person";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const modules = await readModules();
  const [menu, starts, personName] = await Promise.all([
    readMenu(modules),
    readStarts(modules),
    readPersonName(),
  ]);

  return (
    <AppShell
      modules={menu}
      starts={starts}
      personName={personName}
      addContent={modules.flatMap(({ name, AddContent }) =>
        AddContent ? [{ name, content: <AddContent /> }] : [],
      )}
    >
      {children}
    </AppShell>
  );
}
