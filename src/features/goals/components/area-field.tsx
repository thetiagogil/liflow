import { useTranslations } from "next-intl";
import { useState } from "react";
import { SelectField } from "@/shared/components/select-field";
import type { AppModule } from "@/shared/module";

export type Areas = (Pick<AppModule, "name" | "colour"> & { isOn: boolean })[];

type AreaFieldProps = { modules: Areas; first?: string | null };

/** The module a goal or a habit belongs to, or the whole app. */
export function AreaField({ modules, first }: AreaFieldProps) {
  const t = useTranslations();
  const [module, setModule] = useState<string>(first ?? "");

  return (
    <SelectField
      label={t("goals.module")}
      name="module"
      options={[
        { value: "", label: t("goals.noModule") },
        ...modules
          // One that was turned off stays with what already belongs to it.
          .filter(({ isOn, colour }) => isOn || colour === first)
          .map((one) => ({ value: one.colour, label: t(one.name) })),
      ]}
      value={module}
      onValueChange={setModule}
    />
  );
}
