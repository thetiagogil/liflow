import { readMeals } from "@/modules/body/day/server/day";
import { FoodPage } from "@/modules/body/food/components/food-page";
import { addDays, readDayName, today, weekStart } from "@/shared/utils/date";

export default async function FoodRoute({
  searchParams,
}: PageProps<"/fitness/food">) {
  const now = today();
  const day = readDayName((await searchParams).day, now);
  const monday = weekStart(day);

  return (
    <FoodPage
      today={now}
      day={day}
      meals={await readMeals(monday, addDays(monday, 6))}
    />
  );
}
