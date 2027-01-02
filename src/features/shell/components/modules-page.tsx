import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { PageHeader } from "@/shared/components/page-header";
import { TickRow } from "@/shared/components/tick-row";
import type { AppModule, ModuleColour } from "@/shared/module";
import { turnModule } from "../actions/modules";

type ModulesPageProps = {
  modules: Pick<AppModule, "name" | "colour">[];
  /** The ones that are on. */
  on: ModuleColour[];
};

/** Módulos: which parts of the app do I use? */
export function ModulesPage({ modules, on }: ModulesPageProps) {
  const t = useTranslations();

  return (
    <div>
      <PageHeader narrow title={t("modules.title")} />
      <Card title={t("modules.choose")}>
        <p className="text-muted">{t("modules.detail")}</p>
        <ul className="mt-3">
          {modules.map(({ name, colour }) => {
            const isOn = on.includes(colour);

            return (
              <TickRow
                key={colour}
                title={t(name)}
                detail={t(`modules.about.${colour}`)}
                isDone={isOn}
                disabled={isOn && on.length === 1}
                onTick={turnModule.bind(null, colour)}
              />
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
