"use client";

import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";

export function DialogExample() {
  const [open, setOpen] = useState(false);
  const [cents, setCents] = useState<number | null>(null);

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Abrir janela</Button>
      <Dialog title="Adicionar" open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <MoneyField label="Valor" onCentsChange={setCents} />
          <TextField label="Descrição" placeholder="Jantar" />
          <p className="text-sm text-muted">Cents: {cents ?? "none"}</p>
          <Button size="large" wide onClick={() => setOpen(false)}>
            Guardar
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
