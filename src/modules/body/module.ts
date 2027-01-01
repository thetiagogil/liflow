import type { AppModule } from "@/shared/module";
import { readHiddenPages } from "./agreement/server/agreement";
import { readStart } from "./agreement/server/start";
import { loadCareDates } from "./care/server/dates";
import { BodyAccountCards } from "./home/components/account-cards";
import { loadFitness, loadHealth } from "./home/server/home";
import {
  AddFitnessContent,
  AddHealthContent,
} from "./records/components/add-content";

/*
 * Two modules of the app in one folder: they share the agreement to health
 * data and what comes with it, and a module never imports another.
 */

export const fitness: AppModule = {
  name: "body.fitness",
  colour: "fitness",
  icon: "workout",
  pages: [
    { name: "body.today", icon: "calendar", href: "/fitness" },
    {
      name: "body.plan.title",
      icon: "checklist",
      href: "/fitness/plan",
      inMore: true,
    },
    { name: "body.weight.title", icon: "weight", href: "/fitness/weight" },
    { name: "body.food.title", icon: "food", href: "/fitness/food" },
    {
      name: "body.workouts.title",
      icon: "workout",
      href: "/fitness/workouts",
      inMore: true,
    },
  ],
  readHiddenPages,
  readStart: () => readStart("fitness"),
  loadHome: loadFitness,
  AddContent: AddFitnessContent,
  // One card for the health data of the two.
  AccountCard: BodyAccountCards,
};

export const health: AppModule = {
  name: "body.health",
  colour: "health",
  icon: "heart",
  pages: [
    { name: "body.today", icon: "calendar", href: "/health" },
    { name: "body.wellbeing.title", icon: "health", href: "/health/wellbeing" },
    {
      name: "body.care.appointments.title",
      icon: "clinic",
      href: "/health/appointments",
    },
    {
      name: "body.care.vaccines.title",
      icon: "shield",
      href: "/health/vaccines",
    },
  ],
  readHiddenPages,
  readStart: () => readStart("health"),
  loadHome: loadHealth,
  loadDates: loadCareDates,
  AddContent: AddHealthContent,
};
