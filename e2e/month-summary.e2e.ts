import {
  addDays,
  addMonths,
  monthStart,
  showMonth,
  today,
} from "@/shared/utils/date";
import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";

test("a month has the same numbers as Movimentos and compares with before", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  const { data: account } = await database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .select("id")
    .single()
    .throwOnError();
  const { data: food } = await database
    .from("categories")
    .select("id")
    .eq("name", "Restaurantes")
    .single()
    .throwOnError();
  const now = monthStart(today());
  const last = addMonths(now, -1);
  const before = addMonths(now, -2);
  const spend = (cents: number, happened_on: string, kind = "expense") => ({
    kind,
    cents,
    happened_on,
    account_id: account.id,
    category_id: kind === "expense" ? food.id : null,
  });
  await database
    .from("entries")
    .insert([
      spend(1000, before),
      spend(2000, last),
      spend(6000, addDays(last, 9)),
      spend(50000, last, "income"),
      spend(700, now),
    ])
    .throwOnError();

  await page.goto("/finance");
  const main = page.getByRole("main");
  await expect(main).toContainText(
    `${showMonth(last)}: 80,00 €, média de 2 meses: 45,00 €`,
  );
  await expect(page.getByRole("link", { name: "Mês seguinte" })).toHaveCount(0);

  await page.getByRole("link", { name: "Mês anterior" }).click();
  // In January, the month before is of another year, and the page says which.
  const year =
    last.slice(0, 4) === now.slice(0, 4) ? "" : ` ${last.slice(0, 4)}`;
  await expect(page.getByRole("term").first()).toHaveText(
    `Gasto em ${showMonth(last).toLowerCase()}${year}`,
  );
  await expect(page.locator("dd").first()).toHaveText("80,00 €");
  await expect(main).toContainText(`${showMonth(before)}: 10,00 €`);
  // Accounts and debts are the ones of today, so a past month has none.
  await expect(page.getByRole("heading", { name: "Contas" })).toHaveCount(0);

  const chart = page.getByRole("slider", { name: "Dia do mês" });
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    /: 0,00\s€\. Até aqui: 80,00\s€$/,
  );
  await tabTo(page, "Dia do mês");
  await page.keyboard.press("Home");
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    /: 20,00\s€\. Até aqui: 20,00\s€$/,
  );
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width - 2, box.y + 10);
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    /: 0,00\s€\. Até aqui: 80,00\s€$/,
  );
  expect(await findProblems(page)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.goto(`/finance/entries?from=${last}&to=${addDays(now, -1)}`);
  await expect(main).toContainText("80,00 €");
  await expect(main).toContainText("500,00 €");

  // A month to come has nothing to say yet.
  await page.goto("/finance?month=2099-01");
  await expect(page.getByRole("term").first()).toContainText(
    showMonth(now).toLowerCase(),
  );
});
