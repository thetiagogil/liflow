import { useTranslations } from "next-intl";
import { ListRow } from "@/shared/components/list-row";
import { Tile } from "@/shared/components/tile";
import { findLook, type CategoryLook } from "../../categories/domain/look";
import {
  describeEntry,
  isComingIn,
  type Entry,
  type EntryKind,
} from "../domain/entry";

/** The pictures of what has no category. */
const looks: Partial<Record<EntryKind, CategoryLook>> = {
  transfer: { icon: "repeat", colour: "steel" },
  gain: { icon: "summary", colour: "violet" },
  loss: { icon: "summary", colour: "violet" },
  payback_in: { icon: "check", colour: "teal" },
  payback_out: { icon: "check", colour: "teal" },
};

type EntryRowProps = {
  entry: Entry;
  /** The day, where the list has more than one. */
  day?: string;
  /** Puts the category and the account in columns when there is room. */
  inColumns?: boolean;
  href?: string;
  /** Opens beside this list, so the page stays where it is. */
  keepsPlace?: boolean;
  isOpen?: boolean;
};

/** One entry in a list, with the picture of its category. */
export function EntryRow({
  entry,
  day,
  inColumns = false,
  ...row
}: EntryRowProps) {
  const t = useTranslations("finance.entries");
  const { title, detail, value, columns } = describeEntry(entry, t);

  return (
    <ListRow
      {...row}
      picture={
        <Tile {...(looks[entry.kind] ?? findLook(entry.categoryName))} />
      }
      title={title}
      detail={[day, detail].filter(Boolean).join(", ")}
      columns={inColumns ? columns : undefined}
      value={value}
      isGood={isComingIn(entry)}
    />
  );
}
