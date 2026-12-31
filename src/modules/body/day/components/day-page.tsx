"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Card } from "@/shared/components/card";
import { PageHeader } from "@/shared/components/page-header";
import { WeekButtons } from "@/shared/components/week-buttons";
import { WeekDays } from "@/shared/components/week-days";
import { showDay } from "@/shared/utils/date";
import type { SaveStatus } from "@/shared/utils/use-auto-save";
import type { Track } from "../../agreement/domain/agreement";
import { AddRecord } from "../../records/components/add-record";
import { RecordRow } from "../../records/components/record-row";
import { recordKinds } from "../../records/domain/record";
import type { BodyDay } from "../domain/day";
import { MealsCard, NightCard, WeightCard } from "./day-fields";

type DayPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The day on screen, today or before. */
  day: string;
  logged: BodyDay;
  /** The days of this week that have something. */
  done: string[];
  tracks: Track[];
};

/** One field that failed matters more than the others that were saved. */
const worstFirst = ["failed", "saving", "saved"] as const;

/** Hoje: what do I log for this day? The fields save by themselves. */
export function DayPage({ today, day, logged, done, tracks }: DayPageProps) {
  const t = useTranslations("body");
  const [statuses, setStatuses] = useState<Record<string, SaveStatus>>({});
  const status = worstFirst.find((one) =>
    Object.values(statuses).includes(one),
  );
  const part = {
    day,
    onStatus: (field: string, next: SaveStatus) =>
      setStatuses((before) => ({ ...before, [field]: next })),
  };
  const has = (track: Track) => tracks.includes(track);
  const kinds = recordKinds.filter(has);

  return (
    <div>
      <PageHeader
        title={showDay(day)}
        actions={
          <>
            <p
              role="status"
              // After the buttons on a phone and before them on a computer, so
              // they never move. Its room on a phone is there from the start.
              className={`order-last min-w-40 @3xl:order-first @3xl:min-w-0 @3xl:empty:absolute ${status === "failed" ? "text-danger" : "text-muted"}`}
            >
              {status && t(`day.status.${status}`)}
            </p>
            <WeekButtons page="/body" day={day} today={today} />
          </>
        }
      />
      <WeekDays page="/body" day={day} today={today} done={done} />
      {/* One column for each group that this person logs. */}
      <div className="mt-4 grid gap-4 *:min-w-0 @3xl:auto-cols-fr @3xl:grid-flow-col">
        {(has("weight") || has("sleep")) && (
          <div className="flex flex-col gap-4 *:last:grow">
            {has("weight") && (
              <WeightCard
                {...part}
                weight={logged.weight}
                before={logged.weightBefore}
              />
            )}
            {has("sleep") && <NightCard {...part} night={logged.night} />}
          </div>
        )}
        {has("food") && (
          <div className="grid *:min-w-0">
            <MealsCard {...part} meals={logged.meals} />
          </div>
        )}
        {kinds.length > 0 && (
          <div className="flex flex-col gap-4 *:last:grow">
            {kinds.map((kind) => (
              <Card key={kind} title={t(`tracks.${kind}`)}>
                {logged[kind].length > 0 && (
                  <ul className="mb-3">
                    {logged[kind].map((record) => (
                      <RecordRow key={record.id} record={record} />
                    ))}
                  </ul>
                )}
                <AddRecord kind={kind} day={day} look="outline" wide />
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
