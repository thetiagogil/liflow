import type { AppModule } from "@/shared/module";
import { BodyAccountCards } from "./home/components/account-cards";
import { readHiddenPages } from "./agreement/server/agreement";
import { loadHome } from "./home/server/home";
import { AddContent } from "./records/components/add-content";

export const body: AppModule = {
  name: "body.name",
  colour: "body",
  icon: "heart",
  pages: [
    { name: "body.today", icon: "calendar", href: "/body" },
    {
      name: "body.plan.title",
      icon: "checklist",
      href: "/body/plan",
      inMore: true,
    },
    { name: "body.weight.title", icon: "weight", href: "/body/weight" },
    { name: "body.food.title", icon: "food", href: "/body/food" },
    {
      name: "body.workouts.title",
      icon: "workout",
      href: "/body/workouts",
      inMore: true,
    },
    {
      name: "body.health.title",
      icon: "health",
      href: "/body/health",
      inMore: true,
    },
  ],
  readHiddenPages,
  loadHome,
  AddContent,
  AccountCard: BodyAccountCards,
};
