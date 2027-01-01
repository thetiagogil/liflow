import { ModulesPage } from "@/features/shell/components/modules-page";
import { modules } from "@/features/shell/domain/modules";
import { readModules } from "@/features/shell/server/modules";

export default async function ModulesRoute() {
  const on = await readModules();

  return (
    <ModulesPage
      modules={modules.map(({ name, colour }) => ({ name, colour }))}
      on={on.map(({ colour }) => colour)}
    />
  );
}
