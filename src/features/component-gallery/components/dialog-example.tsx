"use client";

import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { Fields } from "@/shared/components/fields";
import { FormActions } from "@/shared/components/form-actions";
import { MoneyField } from "@/shared/components/money-field";
import { NoteField } from "@/shared/components/note-field";
import { TextField } from "@/shared/components/text-field";

export function DialogExample() {
  const [open, setOpen] = useState(false);
  const [cents, setCents] = useState<number | null>(null);

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Abrir janela</Button>
      <Dialog
        title="Editar"
        open={open}
        onOpenChange={setOpen}
        removal={{
          label: "Apagar",
          title: "Apagar este exemplo?",
          detail: "Não é possível recuperar.",
          onConfirm: async () => setOpen(false),
        }}
      >
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <TextField label="Descrição" defaultValue="Jantar" />
          <Fields>
            <MoneyField label="Valor" onCentsChange={setCents} />
            <TextField label="Data" type="date" />
          </Fields>
          <NoteField label="Nota" />
          <p className="text-sm text-muted">Cents: {cents ?? "none"}</p>
          <FormActions>
            <Button type="submit" size="large" wide>
              Guardar
            </Button>
          </FormActions>
        </form>
      </Dialog>
    </div>
  );
}
