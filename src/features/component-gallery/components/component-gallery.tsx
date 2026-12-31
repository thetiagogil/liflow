import type { ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { MonthButtons } from "@/shared/components/month-buttons";
import { WeekButtons } from "@/shared/components/week-buttons";
import { WeekDays } from "@/shared/components/week-days";
import { FormError } from "@/shared/components/form-error";
import { ListRow } from "@/shared/components/list-row";
import { MenuLink, MenuList } from "@/shared/components/menu-link";
import { PageHeader } from "@/shared/components/page-header";
import { PageMessage } from "@/shared/components/page-message";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";
import { ShareBar } from "@/shared/components/share-bar";
import { Tile } from "@/shared/components/tile";
import { TextLink } from "@/shared/components/text-link";
import { ChoiceExample } from "./choice-example";
import { DialogExample } from "./dialog-example";
import { HomeExample } from "./home-example";
import { PersonExample } from "./person-example";
import { SelectExample } from "./select-example";

/* The words here are examples for developers, so they are not in pt.json. */

const colours = [
  ["surface", "bg-surface"],
  ["canvas", "bg-canvas"],
  ["card", "bg-card"],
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
  ["violet", "bg-violet"],
  ["green", "bg-green"],
  ["orange", "bg-orange"],
  ["pink", "bg-pink"],
  ["red", "bg-red"],
  ["teal", "bg-teal"],
  ["steel", "bg-steel"],
];

const texts = [
  ["2xl", "text-2xl wrap-anywhere font-medium"],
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
    <main className="@container mx-auto flex max-w-6xl flex-col gap-12 px-5 py-8 md:px-10">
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
        <CardGrid layout="many">
          <Card title="A seguir" value="55,00 €">
            <ul>
              <ListRow title="Internet" detail="2 jan" value="30,00 €" />
              <ListRow title="Ginásio" detail="5 jan" value="25,00 €" />
              <ListRow title="Um nome muito comprido que passa para a linha de baixo" />
            </ul>
          </Card>
          <Card title="Finanças" tone="finance">
            <ul>
              <ListRow
                title="Almoço"
                picture={<Tile icon="food" colour="red" />}
                detail="Restaurantes"
                value="-9,80 €"
                href="/components"
              />
              <ListRow title="Livro" mark="done" value="15,10 €" />
              <ListRow
                title="Ginásio"
                mark="todo"
                action={
                  <Button look="outline" href="/components">
                    Registar
                  </Button>
                }
              />
              <ListRow title="Listas" detail="3 abertas" href="/components" />
            </ul>
          </Card>
          <Card title="Corpo" tone="body" filled href="/components" opensWhole>
            <p className="text-xl font-semibold">3 de 4</p>
            <p className="text-sm">treinos esta semana</p>
          </Card>
        </CardGrid>
      </Group>

      <Group title="Tile and share bar">
        <div className="flex flex-wrap gap-3">
          <Tile icon="cart" colour="green" />
          <Tile icon="food" colour="red" />
          <Tile icon="home" colour="violet" />
          <Tile icon="train" colour="steel" />
          <Tile icon="heart" colour="teal" />
          <Tile icon="bag" colour="pink" />
          <Tile icon="ticket" colour="orange" />
          <Tile icon="bank" colour="finance" />
          <Tile icon="tag" colour="muted" />
        </div>
        <ShareBar
          parts={[
            { size: 60, colour: "finance" },
            { size: 30, colour: "violet" },
            { size: 10, colour: "orange" },
          ]}
        />
      </Group>

      <Group title="Month buttons">
        <div className="flex flex-wrap gap-3">
          <MonthButtons page="/finance" month="2026-11-01" today="2026-12-30" />
        </div>
      </Group>
      <Group title="Week buttons">
        <div className="flex flex-wrap gap-3">
          <WeekButtons page="/body" day="2026-12-15" today="2026-12-30" />
        </div>
      </Group>
      <Group title="Week days">
        <WeekDays
          page="/body"
          day="2026-12-29"
          today="2026-12-30"
          done={["2026-12-28"]}
        />
      </Group>
      <Group title="Figure">
        <Figures>
          <Figure name="Gasto" value="250,00 €" />
          <Figure
            name="Recebido"
            value="1 000,00 €"
            detail="Novembro: 900,00 €"
          />
        </Figures>
      </Group>

      <Group title="Menu list and menu link">
        <div className="grid items-start gap-8 md:grid-cols-2">
          <div className="rounded-lg bg-canvas p-3.5">
            <MenuList layout="row">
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
            </MenuList>
          </div>
          <MenuList layout="bar">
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
          </MenuList>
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
