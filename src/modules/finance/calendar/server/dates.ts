import { getTranslations } from "next-intl/server";
import type { DatedItem } from "@/shared/module";
import { showCents } from "@/shared/utils/money";
import { nameList } from "../../lists/domain/list";
import { readLists } from "../../lists/server/lists";
import { readComingRepeats } from "../../repeats/server/repeats";

/** What finance gives to the calendar: repeats still to come, lists and trips. */
export async function loadDates(
  firstDay: string,
  lastDay: string,
): Promise<DatedItem[]> {
  const [t, tLists, repeats, lists] = await Promise.all([
    getTranslations("finance"),
    getTranslations("finance.lists"),
    readComingRepeats(firstDay, lastDay),
    readLists(),
  ]);

  return [
    ...lists.flatMap((list) => {
      const { day, trip } = list;
      if (!day || day > lastDay || (trip?.lastDay ?? day) < firstDay) return [];

      return [
        {
          title: nameList(list, tLists),
          detail: t(trip ? "lists.kinds.trip" : "lists.one"),
          day,
          lastDay: trip?.lastDay,
          href: `/finance/lists/${list.id}`,
        },
      ];
    }),
    ...repeats.map(({ repeat, day }) => ({
      title: repeat.name,
      detail: t(`plan.types.${repeat.type}`),
      value: showCents(repeat.cents),
      day,
      href: "/finance/plan",
    })),
  ];
}
