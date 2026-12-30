import { useFormatter, useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import type { AppModule, HomeItem, ModuleHome } from "@/shared/module";
import { chooseTitle } from "../domain/title";

type HomeViewProps = {
  today: Date;
  /** Each module, with what it gives to this page. */
  blocks: {
    module: Pick<AppModule, "name" | "colour" | "pages">;
    home: ModuleHome;
  }[];
};

/** Início: what about today? See the page map in docs/design.md. */
export function HomeView({ today, blocks }: HomeViewProps) {
  const t = useTranslations();
  const format = useFormatter();

  const toLog = blocks.flatMap(({ home }) => home.toLog);
  const logged = blocks.flatMap(({ home }) => home.logged);
  const next = blocks.flatMap(({ home }) => home.next);
  const title = chooseTitle(toLog.length, logged.length);

  // "quarta-feira, 30 de dezembro" is shown as "Quarta, 30 de dezembro".
  const day = format
    .dateTime(today, { weekday: "long", day: "numeric", month: "long" })
    .replace("-feira", "");

  return (
    <div className="max-w-[60rem]">
      <p className="text-sm text-muted first-letter:uppercase">{day}</p>
      <h1 className="mt-1 text-xl font-medium">
        {t(`home.title.${title}`, { count: toLog.length })}
      </h1>
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          {toLog.length > 0 && (
            <Card title={t("home.toLog")}>
              <ul>
                {toLog.map((task, index) => (
                  <ListRow key={index} mark {...task} />
                ))}
              </ul>
            </Card>
          )}
          {title === "nothing" && (
            <Card title={t("home.toLog")}>
              <EmptyMessage
                boxed
                title={t("home.empty.title")}
                detail={t("home.empty.detail")}
              />
            </Card>
          )}
          <ItemList title={t("home.logged")} items={logged} />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          {blocks.map(({ module, home: { line } }) => (
            <Card
              key={module.name}
              title={t(module.name)}
              tone={module.colour}
              href={module.pages[0].href}
            >
              {"empty" in line ? (
                <p className="text-muted">{line.empty}</p>
              ) : (
                <>
                  <p className="text-xl font-medium">{line.value}</p>
                  <p className="text-sm text-muted">{line.detail}</p>
                </>
              )}
            </Card>
          ))}
          <ItemList title={t("home.next")} items={next} />
        </div>
      </div>
    </div>
  );
}

function ItemList({ title, items }: { title: string; items: HomeItem[] }) {
  if (items.length === 0) return null;

  return (
    <Card title={title}>
      <ul>
        {items.map((item, index) => (
          <ListRow key={index} {...item} />
        ))}
      </ul>
    </Card>
  );
}
