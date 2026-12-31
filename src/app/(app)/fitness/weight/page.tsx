import { WeightPage } from "@/modules/body/weight/components/weight-page";
import { readWeights } from "@/modules/body/weight/server/weights";
import { today } from "@/shared/utils/date";

export default async function WeightRoute() {
  const day = today();

  return <WeightPage today={day} weights={await readWeights(day)} />;
}
