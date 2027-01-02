import { redirect } from "next/navigation";
import { planTextVersion } from "@/modules/body/agreement/domain/agreement";
import { readAgreement } from "@/modules/body/agreement/server/agreement";
import { EditPlanPage } from "@/modules/body/plan/components/edit-plan-page";
import { readPlan } from "@/modules/body/plan/server/plan";
import { today } from "@/shared/utils/date";

export default async function EditPlanRoute() {
  const agreement = await readAgreement();
  // The layout asks for the first yes.
  if (!agreement) return null;
  // That page asks for the new yes.
  if (agreement.textVersion < planTextVersion) redirect("/fitness/plan");

  const now = today();
  const { items } = await readPlan(now, now);

  return (
    <EditPlanPage
      items={items.filter(({ endsOn }) => !endsOn)}
      logsWorkouts={agreement.tracks.includes("workouts")}
    />
  );
}
