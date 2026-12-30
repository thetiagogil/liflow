import type { ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { FormError } from "@/shared/components/form-error";
import { ListRow } from "@/shared/components/list-row";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";
import { DialogExample } from "./dialog-example";

/* The words here are examples for developers, so they are not in pt.json. */

const colours = [
  ["surface", "bg-surface"],
  ["soft", "bg-soft"],
  ["line", "bg-line"],
  ["edge", "bg-edge"],
  ["muted", "bg-muted"],
  ["ink", "bg-ink"],
  ["accent", "bg-accent"],
  ["accent-strong", "bg-accent-strong"],
  ["danger", "bg-danger"],
  ["finance", "bg-finance"],
  ["body", "bg-body"],
];

const texts = [
  ["2xl", "text-2xl font-medium"],
  ["xl", "text-xl font-medium"],
  ["lg", "text-lg font-medium"],
  ["base", "text-base"],
  ["sm", "text-sm"],
  ["xs", "text-xs"],
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function ComponentGallery() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-5 py-8 md:px-10">
      <h1 className="text-xl font-medium">Components</h1>

      <Group title="Colours">
        <ul className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {colours.map(([name, colour]) => (
            <li key={name} className="text-sm text-muted">
              <div
                className={`mb-1 h-14 rounded-md border border-line ${colour}`}
              />
              {name}
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Text">
        <div className="flex flex-col gap-2">
          {texts.map(([name, style]) => (
            <p key={name} className={style}>
              {name}: podes gastar 24,50 €
            </p>
          ))}
        </div>
      </Group>

      <Group title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Guardar</Button>
          <Button look="soft">Editar</Button>
          <Button look="plain">Cancelar</Button>
          <Button icon="plus">Adicionar</Button>
          <Button icon="plus" iconOnly>
            Adicionar
          </Button>
          <Button disabled>Guardar</Button>
        </div>
        <div className="max-w-md">
          <Button size="large" wide>
            Guardar
          </Button>
        </div>
      </Group>

      <Group title="Text field">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Nome" placeholder="Conta principal" />
          <TextField label="Nome" hint="Só tu vês este nome." />
          <TextField label="Nome" error="Escreve um nome." />
          <TextField label="Nome" defaultValue="Dinheiro" disabled />
          <TextField
            label="Palavra-passe"
            link={
              <TextLink size="small" href="/components">
                Esqueceste-te?
              </TextLink>
            }
          />
        </div>
      </Group>

      <Group title="Money field">
        <div className="grid gap-5 md:grid-cols-2">
          <MoneyField label="Valor" />
          <MoneyField label="Valor" defaultCents={1860} />
          <MoneyField label="Valor" error="Falta o valor." />
          <MoneyField label="Valor" defaultCents={1860} disabled />
        </div>
      </Group>

      <Group title="Form error and text link">
        <FormError>O email ou a palavra-passe não estão certos.</FormError>
        <div>
          <TextLink href="/components">Voltar a entrar</TextLink>
        </div>
      </Group>

      <Group title="Card and list row">
        <div className="grid items-start gap-8 md:grid-cols-3">
          <Card title="A seguir">
            <ul>
              <ListRow title="Internet" detail="2 jan" value="30,00 €" />
              <ListRow title="Ginásio" detail="5 jan" value="25,00 €" />
              <ListRow title="Um nome muito comprido que passa para a linha de baixo" />
            </ul>
          </Card>
          <Card title="Finanças" tone="finance">
            <ul>
              <ListRow title="Movimentos" href="/components" />
              <ListRow title="Listas" detail="3 abertas" href="/components" />
            </ul>
          </Card>
          <Card title="Corpo" tone="body">
            <p className="text-xl font-medium">3 de 4</p>
            <p className="text-sm text-muted">treinos esta semana</p>
          </Card>
        </div>
      </Group>

      <Group title="Dialog">
        <DialogExample />
      </Group>

      <Group title="Empty message">
        <EmptyMessage
          title="Ainda não há movimentos"
          detail="Adiciona a primeira despesa para começar."
          action={<Button icon="plus">Adicionar</Button>}
        />
      </Group>
    </main>
  );
}
