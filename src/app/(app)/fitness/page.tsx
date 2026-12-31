import { DayRoute } from "@/modules/body/day/components/day-route";

export default async function FitnessRoute({
  searchParams,
}: PageProps<"/fitness">) {
  return <DayRoute module="fitness" day={(await searchParams).day} />;
}
