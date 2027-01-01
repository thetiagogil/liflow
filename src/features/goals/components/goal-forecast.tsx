import { showMonth } from "@/shared/utils/date";
import { showAmount } from "../domain/amount";
import { forecastGoal, type Goal } from "../domain/goal";

type GoalForecastProps = {
  /** Such as "2026-12-30". */
  today: string;
  goal: Goal;
};

/** A bar for now and for some months until the date of the goal. */
export function GoalForecast({ today, goal }: GoalForecastProps) {
  return (
    <ol className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(4.25rem,1fr))] gap-3">
      {forecastGoal(goal, today).map(({ month, amount }, index) => (
        <li key={month} className="flex min-w-0 flex-col text-center text-xs">
          <span className="flex h-32 flex-col justify-end">
            <span className="-mx-1.5 font-medium whitespace-nowrap">
              {showAmount(goal, amount)}
            </span>
            <span
              aria-hidden="true"
              className={`mx-auto mt-1 min-h-1 w-full max-w-24 rounded-md bg-accent ${index === 0 ? "" : "opacity-35"}`}
              style={{ height: `${(amount / goal.target) * 75}%` }}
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
