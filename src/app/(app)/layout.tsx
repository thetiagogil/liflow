import { AppShell } from "@/features/shell/components/app-shell";
import { modules } from "@/features/shell/domain/modules";
import { readPersonName } from "@/features/shell/server/person";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const menu = modules.map(({ name, colour, icon, pages }) => ({
    name,
    colour,
    icon,
    pages,
  }));

  return (
    <AppShell
      modules={menu}
      personName={await readPersonName()}
      addContent={modules.map(
        ({ name, AddContent }) => AddContent && <AddContent key={name} />,
      )}
    >
      {children}
    </AppShell>
  );
}
