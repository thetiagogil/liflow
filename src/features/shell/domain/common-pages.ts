import type { AppModule } from "@/shared/module";

/** The pages of the whole app, beside Início in the main menu. */
export const commonPages: AppModule["pages"] = [
  { name: "calendar.title", icon: "calendar", href: "/calendar" },
  { name: "goals.title", icon: "goal", href: "/goals" },
  { name: "goals.habits.title", icon: "repeat", href: "/habits", inMore: true },
];
