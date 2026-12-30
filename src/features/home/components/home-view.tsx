import { useTranslations } from "next-intl";
import { AddButton } from "@/features/shell/components/add-window";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import type { AppModule, HomeItem, ModuleHome } from "@/shared/module";
import { showDay } from "@/shared/utils/date";
import { chooseTitle } from "../domain/title";

type HomeViewProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** Each module, with what it gives to this page. */
  blocks: {
    module: Pick<AppModule, "name" | "colour" | "pages">;
    home: ModuleHome;
  }[];
};

/** Início: what about today? See the page map in docs/design.md. */
export function HomeView({ today, blocks }: HomeViewProps) {
  const t = useTranslations();

  const toLog = blocks.flatMap(({ home }) => home.toLog);
  const logged = blocks.flatMap(({ home }) => home.logged);
  const next = blocks.flatMap(({ home }) => home.next);
  const title = chooseTitle(toLog.length, logged.length);

  return (
    <div className="max-w-[60rem]">
      <p className="text-sm text-muted">{showDay(today)}</p>
      <h1 className="mt-1 text-xl font-medium">
        {t(`home.title.${title}`, { count: toLog.length })}
      </h1>
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          {toLog.length > 0 && (
            <Card title={t("home.toLog")}>
              <ul>
                {toLog.map((task, index) => (
                  <TaskRow key={index} {...task} />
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

function TaskRow({ title, detail, action, skip }: ModuleHome["toLog"][number]) {
  return (
    <ListRow
      mark
      title={title}
      detail={detail}
      action={
        <>
          {skip && (
            <form action={skip.run}>
              <Button type="submit" look="plain">
                {skip.label}
              </Button>
            </form>
          )}
          {action.href ? (
            <Button look="outline" href={action.href}>
              {action.label}
            </Button>
          ) : (
            <AddButton look="outline">{action.label}</AddButton>
          )}
        </>
      }
    />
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
