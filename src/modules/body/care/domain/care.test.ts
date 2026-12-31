import { expect, test } from "vitest";
import {
  findNextDoses,
  pickNewest,
  splitAppointments,
  type Appointment,
  type Vaccine,
} from "./care";

const visit = (day: string, name: string, time = ""): Appointment => ({
  kind: "appointments",
  id: `${day} ${time}`,
  day,
  name,
  time,
  place: "",
  note: "",
});

const dose = (day: string, name: string, nextDay: string | null): Vaccine => ({
  kind: "vaccines",
  id: day,
  day,
  name,
  nextDay,
  note: "",
});

test("one of today is still to come, and the nearest is first on both sides", () => {
  const { coming, past } = splitAppointments(
    [
      visit("2027-02-01", "Análises"),
      visit("2026-06-01", "Dentista"),
      visit("2026-12-31", "Dentista", "16:00"),
      visit("2026-12-31", "Médico", "09:00"),
      visit("2026-12-30", "Médico"),
    ],
    "2026-12-31",
  );

  expect(coming.map(({ id }) => id)).toEqual([
    "2026-12-31 09:00",
    "2026-12-31 16:00",
    "2027-02-01 ",
  ]);
  expect(past.map(({ day }) => day)).toEqual(["2026-12-30", "2026-06-01"]);
});

test("the last time of each is found, however it is written", () => {
  expect(
    pickNewest([
      visit("2026-06-01", "Dentista"),
      visit("2026-03-01", "Médico"),
      visit("2025-06-01", "dentista"),
    ]).map(({ day }) => day),
  ).toEqual(["2026-06-01", "2026-03-01"]);
});

test("a dose that was taken is not due any more", () => {
  expect(
    findNextDoses([
      dose("2026-10-01", "Gripe", "2027-10-01"),
      dose("2026-05-01", "Tétano", "2027-01-01"),
      dose("2026-04-01", "Hepatite", null),
      dose("2025-10-01", "gripe", "2026-10-01"),
    ]).map(({ name, nextDay }) => [name, nextDay]),
  ).toEqual([
    ["Tétano", "2027-01-01"],
    ["Gripe", "2027-10-01"],
  ]);
});
