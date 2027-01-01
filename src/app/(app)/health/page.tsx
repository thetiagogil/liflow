import { DayRoute } from "@/modules/body/day/components/day-route";

export default async function HealthRoute({
  searchParams,
}: PageProps<"/health">) {
  return <DayRoute module="health" day={(await searchParams).day} />;
}
