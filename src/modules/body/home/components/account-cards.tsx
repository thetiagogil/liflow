import { HealthDataCard } from "../../agreement/components/health-data-card";
import { AssistantCard } from "../../assistant/components/assistant-card";

/** What the module puts on the page Conta. */
export async function BodyAccountCards() {
  return (
    <>
      <HealthDataCard />
      <AssistantCard />
    </>
  );
}
