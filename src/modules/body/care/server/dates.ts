import { getTranslations } from "next-intl/server";
import type { DatedItem } from "@/shared/module";
import { findNextDoses } from "../domain/care";
import { readAppointments, readVaccines } from "./care";

/** The appointments and the next doses between two days, the first one first. */
export async function loadCareDates(
  firstDay: string,
  lastDay: string,
): Promise<DatedItem[]> {
  const [t, appointments, vaccines] = await Promise.all([
    getTranslations("body.care"),
    readAppointments(),
    readVaccines(),
  ]);

  return [
    ...appointments.map(({ name, day, time, place }) => ({
      title: name,
      detail: place || undefined,
      value: time || undefined,
      day,
      href: "/health/appointments",
    })),
    ...findNextDoses(vaccines).map(({ name, nextDay }) => ({
      value: undefined,
      title: t("nextDose", { name }),
      day: nextDay,
      href: "/health/vaccines",
    })),
  ]
    .filter(({ day }) => day >= firstDay && day <= lastDay)
    .sort((a, b) =>
      `${a.day} ${a.value ?? ""}`.localeCompare(`${b.day} ${b.value ?? ""}`),
    );
}
