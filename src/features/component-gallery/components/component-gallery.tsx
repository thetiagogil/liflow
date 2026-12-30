import type { ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure } from "@/shared/components/figure";
import { MonthButtons } from "@/shared/components/month-buttons";
import { FormError } from "@/shared/components/form-error";
import { ListRow } from "@/shared/components/list-row";
import { MenuLink } from "@/shared/components/menu-link";
import { PageHeader } from "@/shared/components/page-header";
import { PageMessage } from "@/shared/components/page-message";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";
import { ChoiceExample } from "./choice-example";
import { DialogExample } from "./dialog-example";
import { HomeExample } from "./home-example";
import { PersonExample } from "./person-example";
import { SelectExample } from "./select-example";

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
          <Button look="outline">Confirmar</Button>
          <Button look="outline" href="/components">
            Abrir página
          </Button>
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

      <Group title="Select field">
        <SelectExample />
      </Group>

      <Group title="Choice and checkbox field">
        <ChoiceExample />
      </Group>

      <Group title="Page header">
        <PageHeader
          title="Conta à ordem"
          detail="Banco"
          back={{ label: "Todas as contas", href: "/components" }}
          actions={<Button look="soft">Editar</Button>}
        />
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
          <Card title="A seguir" value="55,00 €">
            <ul>
              <ListRow title="Internet" detail="2 jan" value="30,00 €" />
              <ListRow title="Ginásio" detail="5 jan" value="25,00 €" />
              <ListRow title="Um nome muito comprido que passa para a linha de baixo" />
            </ul>
          </Card>
          <Card title="Finanças" tone="finance">
            <ul>
              <ListRow title="Movimentos" href="/components" />
              <ListRow
                title="Ginásio"
                mark
                action={
                  <Button look="outline" href="/components">
                    Registar
                  </Button>
                }
              />
              <ListRow title="Listas" detail="3 abertas" href="/components" />
            </ul>
          </Card>
          <Card title="Corpo" tone="body" href="/components">
            <p className="text-xl font-medium">3 de 4</p>
            <p className="text-sm text-muted">treinos esta semana</p>
          </Card>
        </div>
      </Group>

      <Group title="Month buttons">
        <div className="flex flex-wrap gap-3">
          <MonthButtons page="/finance" month="2026-11-01" today="2026-12-30" />
        </div>
      </Group>
      <Group title="Figure">
        <dl className="flex flex-wrap gap-x-12 gap-y-4">
          <Figure name="Gasto" value="250,00 €" />
          <Figure
            name="Recebido"
            value="1 000,00 €"
            detail="Novembro: 900,00 €"
          />
        </dl>
      </Group>

      <Group title="Menu link">
        <div className="grid items-start gap-8 md:grid-cols-3">
          <ul>
            <MenuLink href="/components" icon="home" layout="row">
              Início
            </MenuLink>
            <MenuLink
              href="/components"
              icon="wallet"
              layout="row"
              current="page"
            >
              Finanças
            </MenuLink>
          </ul>
          <ul>
            <MenuLink href="/components" icon="home" layout="icon">
              Início
            </MenuLink>
            <MenuLink
              href="/components"
              icon="wallet"
              layout="icon"
              current="true"
            >
              Finanças
            </MenuLink>
          </ul>
          <ul className="flex">
            <MenuLink href="/components" icon="home" layout="bar">
              Início
            </MenuLink>
            <MenuLink
              href="/components"
              icon="wallet"
              layout="bar"
              current="page"
            >
              Finanças
            </MenuLink>
          </ul>
        </div>
      </Group>

      <Group title="Person menu">
        <PersonExample />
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
        <EmptyMessage
          boxed
          title="O teu dia aparece aqui"
          detail="O que falta registar e o que já registaste hoje."
        />
      </Group>

      <Group title="Page message">
        <PageMessage
          title="Esta página não existe"
          detail="O endereço pode estar errado."
          action={<Button href="/components">Voltar</Button>}
        />
      </Group>
      <Group title="Início with example data">
        <HomeExample />
      </Group>
    </main>
  );
}
