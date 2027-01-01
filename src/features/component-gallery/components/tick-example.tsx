"use client";

import { useState } from "react";
import { Notices } from "@/shared/components/notices";
import { TickRow } from "@/shared/components/tick-row";
import { WeekdaysField } from "@/shared/components/weekdays-field";
import type { Weekday } from "@/shared/utils/date";

/** One that saves with a notice, one that always fails, and the days of a week. */
export function TickExample() {
  const [isDone, setIsDone] = useState(true);
  const [days, setDays] = useState<Weekday[]>(["mon", "thu"]);

  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <ul>
        <TickRow
          title="Ginásio"
          detail="Treino, 45 min"
          isDone={isDone}
          onTick={async (next) => {
            setIsDone(next);
            return true;
          }}
        />
        <TickRow
          title="Um que não guarda"
          isDone={false}
          onTick={async () => false}
        />
      </ul>
      <WeekdaysField
        label="Dias"
        name="days"
        chosen={days}
        onChosenChange={setDays}
      />
      <div className="fixed inset-x-0 bottom-0">
        <Notices undoChange={async () => true} />
      </div>
    </div>
  );
}
