import { HomeView } from "@/features/home/components/home-view";
import { readHabits } from "@/features/goals/server/habits";
import { readModules } from "@/features/shell/server/modules";
import { today } from "@/shared/utils/date";

export default async function HomePage() {
  const day = today();
  const modules = await readModules();
  const [habits, ...blocks] = await Promise.all([
    readHabits(day),
    ...modules.map(async (module) => ({
      module,
      home: await module.loadHome(),
    })),
  ]);

  return <HomeView today={day} {...{ blocks, habits }} />;
}
