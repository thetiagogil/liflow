import { useTranslations } from "next-intl";
import { DayMark } from "@/features/calendar/components/day-mark";
import { tickHabit } from "@/features/goals/actions/habits";
import { measureHabit, type Habit } from "@/features/goals/domain/habit";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { ModuleLink } from "@/shared/components/module-link";
import { PageHeader } from "@/shared/components/page-header";
import { TickRow } from "@/shared/components/tick-row";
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
  habits: Habit[];
};

/** Início: what about today? See the page map in docs/design.md. */
export function HomeView({ today, blocks, habits }: HomeViewProps) {
  const t = useTranslations();

  const plan = blocks.flatMap(({ home }) => home.plan ?? []);
  const done = plan.filter(({ isDone }) => isDone).length;
  const openHabits = habits
    .map((habit) => ({ ...habit, ...measureHabit(habit, today) }))
    .filter(({ isOpen }) => isOpen);
  // The others can still wait for another day of the week.
  const needed = openHabits.filter(({ isForToday }) => isForToday);
  const toDo = plan.length + needed.length;
  const allDone = done + needed.filter(({ isDone }) => isDone).length;
  // A row runs in the browser, which can't get the functions of a module.
  const toLog = blocks.flatMap(({ module: { colour, icon }, home }) =>
    home.toLog.map((task) => ({ ...task, module: { colour, icon } })),
  );
  const logged = blocks.flatMap(({ home }) => home.logged);
  const next = blocks
    .flatMap(({ home }) => home.next)
    .toSorted((a, b) => a.day.localeCompare(b.day));
  const title = chooseTitle({
    toLog: toLog.length,
    logged: logged.length,
    planned: toDo,
    done: allDone,
  });
  const hasToday = plan.length + openHabits.length + toLog.length > 0;
  const loggedText = logged
    .map(({ title, value }) => (value ? `${title} ${value}` : title))
    .join(", ");

  return (
    <div>
      <PageHeader
        title={t(`home.title.${title}`, {
          count: toLog.length + toDo - allDone,
        })}
        detail={showDay(today)}
        // What is logged goes away, so only what is ticked can fill the line.
        progress={
          toDo > 0
            ? {
                ratio: allDone / (toDo + toLog.length),
                text: t("home.progress", {
                  done: allDone,
                  all: toDo + toLog.length,
                }),
              }
            : undefined
        }
      />
      <CardGrid layout="side">
        <div className="flex flex-col gap-5">
          {plan.length > 0 && (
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
          )}
          {openHabits.length > 0 && (
            <Card title={t("home.habits")} href="/habits">
              <ul>
                {openHabits.map(({ id, name, days, times, isDone }) => (
                  <TickRow
                    key={id}
                    title={name}
                    detail={t("home.habitDone", {
                      done: days.length,
                      times,
                    })}
                    isDone={isDone}
                    onTick={tickHabit.bind(null, id, today)}
                  />
                ))}
              </ul>
            </Card>
          )}
          {toLog.length > 0 && (
            <Card title={t("home.toLog")} value={`${toLog.length}`}>
              <ul>
                {toLog.map(({ module, ...task }, index) => (
                  <TaskRow key={index} {...task} module={module} />
                ))}
              </ul>
            </Card>
          )}
          {!hasToday ? (
            <EmptyMessage
              boxed
              title={t(loggedText ? "home.logged" : "home.empty.title")}
              detail={loggedText || t("home.empty.detail")}
            />
          ) : (
            loggedText && (
              <p className="px-5 text-sm text-muted">
                {t("home.loggedLine", { items: loggedText })}
              </p>
            )
          )}
        </div>
        <div className="flex flex-col gap-5">
          <Card title={t("home.modules")}>
            <ul>
              {blocks.map(({ module, home: { line } }) => (
                <ModuleLink
                  key={module.name}
                  name={t(module.name)}
                  colour={module.colour}
                  icon={module.icon}
                  href={module.pages[0].href}
                  detail={"empty" in line ? line.empty : line.detail}
                  value={"empty" in line ? undefined : line.value}
                />
              ))}
            </ul>
          </Card>
          {next.length > 0 && (
            <Card title={t("home.next")} href="/calendar">
              <ul>
                {next.map(({ day, ...item }, index) => (
                  <ListRow
                    key={index}
                    {...item}
                    picture={<DayMark day={day} />}
                  />
                ))}
              </ul>
            </Card>
          )}
        </div>
      </CardGrid>
    </div>
  );
}
