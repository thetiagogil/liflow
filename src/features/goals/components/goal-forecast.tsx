import { showMonth } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { forecastGoal, type Goal } from "../domain/goal";

type GoalForecastProps = {
  /** Such as "2026-12-30". */
  today: string;
  goal: Goal;
};

/** A bar for now and for some months until the date of the goal. */
export function GoalForecast({ today, goal }: GoalForecastProps) {
  return (
    <ol className="mt-3 grid auto-cols-fr grid-flow-col gap-3">
      {forecastGoal(goal, today).map(({ month, cents }, index) => (
        <li key={month} className="flex min-w-0 flex-col text-center text-xs">
          <span className="flex h-32 flex-col justify-end">
            <span className="-mx-1.5 font-medium whitespace-nowrap">
              {showCents(cents)}
            </span>
            <span
              aria-hidden="true"
              className={`mx-auto mt-1 min-h-1 w-full max-w-24 rounded-md bg-accent ${index === 0 ? "" : "opacity-35"}`}
              style={{ height: `${(cents / goal.targetCents) * 75}%` }}
            />
          </span>
          <span className="mt-1 text-muted">
            {showMonth(month)} {month.slice(0, 4)}
          </span>
        </li>
      ))}
    </ol>
  );
}
