import type { ComponentProps } from "react";
import { HealthDataCard } from "../../agreement/components/health-data-card";
import { AssistantCard } from "../../assistant/components/assistant-card";

/** What the module puts on the page Conta. */
export async function BodyAccountCards(
  props: ComponentProps<typeof HealthDataCard>,
) {
  return (
    <>
      <HealthDataCard {...props} />
      <AssistantCard />
    </>
  );
}
