import { useFormatter, useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { Figure, Figures } from "@/shared/components/figure";
import { PageHeader } from "@/shared/components/page-header";
import { TodayButton, WeekBar } from "@/shared/components/week-bar";
import { weekStart } from "@/shared/utils/date";
import type { Track } from "../../agreement/domain/agreement";
import type { Night } from "../../day/domain/night";
import { RecordRow } from "../../records/components/record-row";
import type { Medicine, Pain } from "../../records/domain/record";
import { showMinutes } from "../../shared/minutes";
import { averageRest, averageSleep, countPainDays } from "../domain/week";
import { NightsChart } from "./nights-chart";

type WellbeingPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** Any day of the week on screen. */
  day: string;
  tracks: Track[];
  /** These three have the week on screen and the one before. */
  nights: (Night & { day: string })[];
  pains: Pain[];
  medicines: Medicine[];
};

/** Saúde: how have I been feeling? Sleep, pain and medication of a week. */
export function WellbeingPage({
  today,
  day,
  tracks,
  nights,
  pains,
  medicines,
}: WellbeingPageProps) {
  const t = useTranslations("body");
  const format = useFormatter();
  const monday = weekStart(day);
  const inWeek = (one: { day: string }) => one.day >= monday;
  const before = (one: { day: string }) => one.day < monday;
  const compare = (value: string | null) =>
    value ? t("wellbeing.weekBefore", { value }) : undefined;

  const showRest = (rest: number | null) =>
    rest === null
      ? null
      : t("wellbeing.restOf", {
          rest: format.number(rest, { maximumFractionDigits: 1 }),
        });
  const showSleep = (minutes: number | null) =>
    minutes === null ? null : showMinutes(minutes);
  const sleep = showSleep(averageSleep(nights.filter(inWeek)));
  const rest = showRest(averageRest(nights.filter(inWeek)));
  const lists = [
    { track: "pains" as const, records: pains.filter(inWeek) },
    { track: "medicines" as const, records: medicines.filter(inWeek) },
  ].filter(({ track }) => tracks.includes(track));

  return (
    <div>
      <PageHeader
        title={t("wellbeing.title")}
        actions={<TodayButton page="/health/wellbeing" {...{ day, today }} />}
      >
        <div className="flex flex-col gap-5">
          <WeekBar page="/health/wellbeing" {...{ day, today }} />
          {(sleep || rest || tracks.includes("pains")) && (
            <Figures>
              {tracks.includes("sleep") && sleep && (
                <Figure
                  name={t("wellbeing.sleep")}
                  value={sleep}
                  detail={compare(
                    showSleep(averageSleep(nights.filter(before))),
                  )}
                />
              )}
              {tracks.includes("sleep") && rest && (
                <Figure
                  name={t("wellbeing.rest")}
                  value={rest}
                  detail={compare(showRest(averageRest(nights.filter(before))))}
                />
              )}
              {tracks.includes("pains") && (
                <Figure
                  name={t("wellbeing.painDays")}
                  value={String(countPainDays(pains.filter(inWeek)))}
                  detail={compare(String(countPainDays(pains.filter(before))))}
                />
              )}
            </Figures>
          )}
        </div>
      </PageHeader>
      <div className="flex flex-col gap-5">
        {tracks.includes("sleep") && (
          <Card title={t("wellbeing.nights")}>
            <NightsChart monday={monday} nights={nights} />
          </Card>
        )}
        {lists.length > 0 && (
          <div className="grid gap-5 *:min-w-0 @3xl:auto-cols-fr @3xl:grid-flow-col">
            {lists.map(({ track, records }) => (
              <Card key={track} title={t(`tracks.${track}`)}>
                {records.length > 0 ? (
                  <ul>
                    {records.map((record) => (
                      <RecordRow key={record.id} record={record} showsDay />
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">{t("wellbeing.nothing")}</p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
