import { getTranslations } from "next-intl/server";
import { RenewPage } from "@/modules/body/agreement/components/renew-page";
import { planTextVersion } from "@/modules/body/agreement/domain/agreement";
import { readAgreement } from "@/modules/body/agreement/server/agreement";
import { PlanPage } from "@/modules/body/plan/components/plan-page";
import { readPlan } from "@/modules/body/plan/server/plan";
import { addDays, readDayName, today, weekStart } from "@/shared/utils/date";

export default async function PlanRoute({
  searchParams,
}: PageProps<"/fitness/plan">) {
  const agreement = await readAgreement();
  // The layout asks for the first yes.
  if (!agreement) return null;
  if (agreement.textVersion < planTextVersion) {
    const t = await getTranslations("body.plan");
    return <RenewPage title={t("title")} />;
  }

  const now = today();
  const day = readDayName((await searchParams).day, now);
  const monday = weekStart(day);
  const [plan, current] = await Promise.all([
    readPlan(monday, addDays(monday, 6)),
    readPlan(now, now),
  ]);

  return (
    <PlanPage
      today={now}
      {...{ day, plan, current }}
      logsWorkouts={agreement.tracks.includes("workouts")}
    />
  );
}
