"use client";

import { useTranslations } from "next-intl";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  createContext,
  useContext,
  useRef,
  useState,
} from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { Dialog } from "@/shared/components/dialog";
import type { TextName } from "@/shared/module";

const OpenAddWindow = createContext(() => {});

/** What one module puts in the window. */
export type AddContent = { name: TextName; content: ReactNode };

type AddWindowProps = {
  contents: AddContent[];
  /** The module that is open, if any. The window starts on it. */
  openModule?: TextName;
  children: ReactNode;
};

/** The one window that adds things. Every `AddButton` inside opens it. */
export function AddWindow({ contents, openModule, children }: AddWindowProps) {
  const t = useTranslations("shell");
  const [open, setOpen] = useState(false);
  // Past the choice of module, so typing can start at once.
  const place = useRef<HTMLDivElement>(null);

  return (
    <OpenAddWindow value={() => setOpen(true)}>
      {children}
      <Dialog
        title={t("add")}
        open={open}
        onOpenChange={setOpen}
        startsIn={place}
      >
        <Contents contents={contents} first={openModule} place={place} />
      </Dialog>
    </OpenAddWindow>
  );
}

/** One module at a time, with a choice when there are more. */
function Contents({
  contents,
  first,
  place,
}: {
  contents: AddContent[];
  first?: TextName;
  place: RefObject<HTMLDivElement | null>;
}) {
  const t = useTranslations();
  const [chosen, setChosen] = useState<string | undefined>(first);
  const current = contents.find(({ name }) => name === chosen) ?? contents[0];

  return (
    <>
      {contents.length > 1 && current && (
        <div className="mb-5">
          <ChoiceField
            label={t("shell.addTo")}
            name="module"
            options={contents.map(({ name }) => ({
              value: name,
              label: t(name),
            }))}
            value={current.name}
            onValueChange={setChosen}
          />
        </div>
      )}
      {/* Two modules can share a form. The key starts it again for each one. */}
      <div key={current?.name} ref={place}>
        {current?.content}
      </div>
    </>
  );
}

/** Opens the add window, from a menu or from something still to log. */
export function AddButton(
  props: Pick<
    ComponentProps<typeof Button>,
    "children" | "icon" | "iconOnly" | "look" | "size" | "wide"
  >,
) {
  return <Button {...props} onClick={useContext(OpenAddWindow)} />;
}
