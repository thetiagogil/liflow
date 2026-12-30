import { useTranslations } from "next-intl";
import { TwoWeeks } from "@/features/calendar/components/two-weeks";
import type { CalendarItem } from "@/features/calendar/domain/month";
import { AddButton } from "@/features/shell/components/add-window";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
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
  /** What the calendar has for the next two weeks. */
  dates: CalendarItem[];
};

/** Início: what about today? See the page map in docs/design.md. */
export function HomeView({ today, blocks, dates }: HomeViewProps) {
  const t = useTranslations();

  const toLog = blocks.flatMap(({ home }) => home.toLog);
  const logged = blocks.flatMap(({ home }) => home.logged);
  const next = blocks.flatMap(({ home }) => home.next);
  const title = chooseTitle(toLog.length, logged.length);
  const loggedCard = logged.length > 0 && (
    <Card title={t("home.logged")}>
      <ItemList items={logged} />
    </Card>
  );

  return (
    <div className="flex grow flex-col">
      <PageHeader
        title={t(`home.title.${title}`, { count: toLog.length })}
        actions={<p className="text-muted">{showDay(today)}</p>}
      />
      <div className="grid gap-4 *:min-w-0 @3xl:grow @3xl:grid-cols-3 @3xl:grid-rows-[auto_1fr]">
        <div className="grid @3xl:col-span-2">
          {toLog.length > 0 ? (
            <Card title={t("home.toLog")}>
              <ul>
                {toLog.map((task, index) => (
                  <TaskRow key={index} {...task} />
                ))}
              </ul>
            </Card>
          ) : (
            loggedCard || (
              <Card title={t("home.toLog")}>
                <EmptyMessage
                  title={t("home.empty.title")}
                  detail={t("home.empty.detail")}
                />
              </Card>
            )
          )}
        </div>
        <div className="grid gap-4">
          {blocks.map(({ module, home: { line } }) => (
            <Card
              key={module.name}
              title={t(module.name)}
              tone={module.colour}
              filled
              href={module.pages[0].href}
              opensWhole
            >
              {"empty" in line ? (
                <p>{line.empty}</p>
              ) : (
                <>
                  <p className="text-2xl font-semibold wrap-anywhere">
                    {line.value}
                  </p>
                  <p className="text-sm">{line.detail}</p>
                </>
              )}
            </Card>
          ))}
        </div>
        {(next.length > 0 || dates.length > 0) && (
          <div
            className={`@3xl:col-span-3 ${next.length > 0 ? "grid" : "hidden @3xl:grid"}`}
          >
            <Card title={t("home.next")} fills>
              {/* With room, all the days are there, also the empty ones. */}
              <div className={dates.length > 0 ? "@3xl:hidden" : ""}>
                <ItemList items={next} />
              </div>
              {dates.length > 0 && (
                <div className="hidden @3xl:grid">
                  <TwoWeeks today={today} items={dates} />
                </div>
              )}
            </Card>
          </div>
        )}
        {toLog.length > 0 && loggedCard && (
          <div className="grid @3xl:col-span-3">{loggedCard}</div>
        )}
      </div>
    </div>
  );
}

function TaskRow({ title, detail, action, skip }: ModuleHome["toLog"][number]) {
  return (
    <ListRow
      mark="todo"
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

function ItemList({ items }: { items: HomeItem[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <ListRow key={index} {...item} />
      ))}
    </ul>
  );
}
