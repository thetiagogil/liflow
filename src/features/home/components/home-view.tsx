import { useTranslations } from "next-intl";
import { DayMark } from "@/features/calendar/components/day-mark";
import { TwoWeeks } from "@/features/calendar/components/two-weeks";
import type { CalendarItem } from "@/features/calendar/domain/month";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { TickRow } from "@/shared/components/tick-row";
import { Tile } from "@/shared/components/tile";
import type { AppModule, ModuleHome } from "@/shared/module";
import { showDay } from "@/shared/utils/date";
import { chooseTitle } from "../domain/title";
import { TaskRow } from "./task-row";

type HomeViewProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** Each module, with what it gives to this page. */
  blocks: {
    module: Pick<AppModule, "name" | "colour" | "icon" | "pages">;
    home: ModuleHome;
  }[];
  /** What the calendar has for the next two weeks. */
  dates: CalendarItem[];
};

/** Início: what about today? See the page map in docs/design.md. */
export function HomeView({ today, blocks, dates }: HomeViewProps) {
  const t = useTranslations();

  const plan = blocks.flatMap(({ home }) => home.plan ?? []);
  const done = plan.filter(({ isDone }) => isDone).length;
  const toLog = blocks.flatMap(({ home }) => home.toLog);
  const logged = blocks.flatMap(({ home }) => home.logged);
  const next = blocks
    .flatMap(({ home }) => home.next)
    .toSorted((a, b) => a.day.localeCompare(b.day));
  const title = chooseTitle({
    toLog: toLog.length,
    logged: logged.length,
    planned: plan.length,
    done,
  });
  const loggedCard = logged.length > 0 && (
    <Card title={t("home.logged")}>
      <ul>
        {logged.map((item, index) => (
          <ListRow key={index} {...item} />
        ))}
      </ul>
    </Card>
  );

  const toLogCard = toLog.length > 0 && (
    // With a plan above it on a phone, the title of the page is not enough.
    <Card title={t("home.toLog")} quiet={plan.length === 0}>
      <ul>
        {toLog.map((task, index) => (
          <TaskRow key={index} {...task} />
        ))}
      </ul>
    </Card>
  );
  const modulesCard = (
    <Card title={t("home.modules")}>
      <ul className="@3xl:*:py-3">
        {blocks.map(({ module, home: { line } }) => (
          <ListRow
            key={module.name}
            module={module.colour}
            picture={<Tile icon={module.icon} colour="module" />}
            title={t(module.name)}
            detail={"empty" in line ? line.empty : line.detail}
            value={"empty" in line ? undefined : line.value}
            href={module.pages[0].href}
          />
        ))}
      </ul>
    </Card>
  );

  return (
    <div className="flex grow flex-col">
      <PageHeader
        title={t(`home.title.${title}`, {
          count: toLog.length + plan.length - done,
        })}
        detail={showDay(today)}
      />
      <div className="grid gap-x-16 gap-y-8 *:min-w-0 @3xl:grid-cols-[1.35fr_1fr]">
        {plan.length > 0 ? (
          <>
            <Card
              title={t("home.plan")}
              value={t("home.planDone", { done, all: plan.length })}
            >
              <ul>
                {plan.map(({ id, tick, ...item }) => (
                  <TickRow key={id} {...item} onTick={tick} />
                ))}
              </ul>
            </Card>
            <div className="flex flex-col gap-8">
              {toLogCard}
              {modulesCard}
            </div>
          </>
        ) : (
          <>
            {toLogCard || loggedCard || (
              <Card title={t("home.toLog")} quiet>
                <EmptyMessage
                  boxed
                  title={t("home.empty.title")}
                  detail={t("home.empty.detail")}
                />
              </Card>
            )}
            {modulesCard}
          </>
        )}
        {(next.length > 0 || dates.length > 0) && (
          <div
            className={`@3xl:col-span-2 ${next.length > 0 ? "" : "hidden @3xl:block"}`}
          >
            <Card title={t("home.next")}>
              {/* With room, all the days are there, also the empty ones. */}
              <ul className={dates.length > 0 ? "@3xl:hidden" : ""}>
                {next.map(({ day, ...item }, index) => (
                  <ListRow
                    key={index}
                    {...item}
                    picture={<DayMark day={day} />}
                  />
                ))}
              </ul>
              {dates.length > 0 && (
                <div className="mt-3 hidden @3xl:block">
                  <TwoWeeks today={today} items={dates} />
                </div>
              )}
            </Card>
          </div>
        )}
        {(plan.length > 0 || toLog.length > 0) && loggedCard && (
          <div className="@3xl:col-span-2">{loggedCard}</div>
        )}
      </div>
    </div>
  );
}
