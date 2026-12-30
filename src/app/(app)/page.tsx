import { HomeView } from "@/features/home/components/home-view";
import { modules } from "@/features/shell/domain/modules";
import { today } from "@/shared/utils/date";

export default async function HomePage() {
  const blocks = await Promise.all(
    modules.map(async (module) => ({ module, home: await module.loadHome() })),
  );

  return <HomeView today={today()} blocks={blocks} />;
}
