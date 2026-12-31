import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { addDays, showWeek, weekStart } from "@/shared/utils/date";
import { AddRecord } from "../../records/components/add-record";
import { RecordRow } from "../../records/components/record-row";
import type { Workout } from "../../records/domain/record";
import { showMinutes } from "../../shared/minutes";
import { groupByWeek, rankWorkouts, sumMinutes } from "../domain/training";

/** How many different workouts the ranking has. */
const kindsInList = 6;

type WorkoutsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The last weeks, the newest first. */
  workouts: Workout[];
};

/** Treinos: how much am I training? */
export function WorkoutsPage({ today, workouts }: WorkoutsPageProps) {
  const t = useTranslations("body");
  const monday = weekStart(today);
  const weeks = groupByWeek(workouts);
  const findWeek = (start: string) =>
    weeks.find((week) => week.monday === start)?.workouts ?? [];
  const thisWeek = findWeek(monday);
  const lastWeek = findWeek(addDays(monday, -7));
  const ranking = rankWorkouts(workouts);
  const header = (
    <PageHeader
      title={t("workouts.title")}
      actions={<AddRecord kind="workouts" day={today} />}
    />
  );

  if (workouts.length === 0) {
    return (
      <div>
        {header}
        <EmptyMessage
          boxed
          title={t("workouts.emptyTitle")}
          detail={t("workouts.emptyDetail")}
        />
      </div>
    );
  }

  return (
    <div>
      {header}
      <div className="grid gap-4 *:min-w-0 @3xl:grid-cols-3">
        <div className="@3xl:col-span-3">
          <Figures>
            <Figure
              name={t("workouts.thisWeek")}
              value={String(thisWeek.length)}
              detail={t("lastWeek", { value: String(lastWeek.length) })}
            />
            <Figure
              name={t("workouts.timeThisWeek")}
              value={showMinutes(sumMinutes(thisWeek))}
              detail={t("lastWeek", {
                value: showMinutes(sumMinutes(lastWeek)),
              })}
            />
          </Figures>
        </div>
        <div className="flex flex-col gap-4 *:last:grow @3xl:col-span-2">
          {weeks.map((week) => (
            <Card
              key={week.monday}
              title={showWeek(week.monday)}
              value={showMinutes(sumMinutes(week.workouts))}
            >
              <ul>
                {week.workouts.map((workout) => (
                  <RecordRow key={workout.id} record={workout} showsDay />
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <div className="grid *:min-w-0">
          <Card title={t("workouts.most")}>
            <ul>
              {ranking.slice(0, kindsInList).map(({ name, count, minutes }) => (
                <ListRow
                  key={name}
                  title={name}
                  // The time is here, so every line is as wide as the others.
                  detail={t("workouts.countAndTime", {
                    count,
                    time: showMinutes(minutes),
                  })}
                  progress={minutes / ranking[0]!.minutes}
                />
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
