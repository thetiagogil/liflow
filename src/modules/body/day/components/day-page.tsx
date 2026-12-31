"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import { WeekButtons } from "@/shared/components/week-buttons";
import { WeekDays } from "@/shared/components/week-days";
import { showShortDay } from "@/shared/utils/date";
import type { SaveStatus } from "@/shared/utils/use-auto-save";
import type { Track } from "../../agreement/domain/agreement";
import { AddRecord } from "../../records/components/add-record";
import { RecordRow } from "../../records/components/record-row";
import { recordKinds } from "../../records/domain/record";
import type { BodyDay } from "../domain/day";
import { MealsCard, NightFields, WeightField } from "./day-fields";

type DayPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The day on screen, today or before. */
  day: string;
  logged: BodyDay;
  /** The days of this week that have something. */
  done: string[];
  /** What this person logs in the open module. */
  tracks: Track[];
  /** The first page of that module. */
  page: "/fitness" | "/health";
};

/** One field that failed matters more than the others that were saved. */
const worstFirst = ["failed", "saving", "saved"] as const;

/** Hoje: what do I log for this day? The fields save by themselves. */
export function DayPage({
  today,
  day,
  logged,
  done,
  tracks,
  page,
}: DayPageProps) {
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
        // The week below says which day of it this is.
        title={showShortDay(day)}
        detail={
          <p
            role="status"
            // Its room is there from the start, so nothing moves.
            className={`min-h-6 ${status === "failed" ? "font-medium text-surface" : ""}`}
          >
            {status && t(`day.status.${status}`)}
          </p>
        }
        actions={<WeekButtons {...{ page, day, today }} />}
      >
        <WeekDays {...{ page, day, today, done }} />
      </PageHeader>
      {tracks.length === 0 && (
        <EmptyMessage
          boxed
          title={t("day.emptyTitle")}
          detail={t("day.emptyDetail")}
          action={<Button href="/account">{t("day.choose")}</Button>}
        />
      )}
      {/* One column for each group that this person logs. */}
      <div className="flex flex-col gap-x-10 gap-y-8 *:min-w-0 @3xl:flex-row @3xl:*:flex-1 @3xl:*:first:flex-[1.25] @3xl:*:nth-2:flex-[1.1]">
        {(has("weight") || has("sleep")) && (
          <Card title={t("day.night")} quiet>
            {has("weight") && (
              <WeightField
                {...part}
                weight={logged.weight}
                before={logged.weightBefore}
              />
            )}
            {has("sleep") && <NightFields {...part} night={logged.night} />}
          </Card>
        )}
        {has("food") && <MealsCard {...part} meals={logged.meals} />}
        {kinds.length > 0 && (
          <div className="flex flex-col gap-8">
            {kinds.map((kind) => (
              <Card key={kind} title={t(`tracks.${kind}`)}>
                {logged[kind].length > 0 && (
                  <ul className="mb-3">
                    {logged[kind].map((record) => (
                      <RecordRow key={record.id} record={record} />
                    ))}
                  </ul>
                )}
                <AddRecord kind={kind} day={day} look="soft" wide />
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
