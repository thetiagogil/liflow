"use client";

import { PersonMenu } from "@/shared/components/person-menu";

const items = [{ label: "Terminar sessão", onSelect: () => {} }];

export function PersonExample() {
  return (
    <div className="flex max-w-56 flex-col gap-4">
      <PersonMenu name="Ana" label="Conta de Ana" showName items={items} />
      <div>
        <PersonMenu name="Rui" label="Conta de Rui" items={items} />
      </div>
    </div>
  );
}
