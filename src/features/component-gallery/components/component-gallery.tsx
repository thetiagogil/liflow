import type { ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { Card, CardPart } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { MonthButtons } from "@/shared/components/month-buttons";
import { WeekButtons } from "@/shared/components/week-buttons";
import { WeekDays } from "@/shared/components/week-days";
import { FormError } from "@/shared/components/form-error";
import { LineChart } from "@/shared/components/line-chart";
import { ListRow } from "@/shared/components/list-row";
import { MenuLink, MenuList } from "@/shared/components/menu-link";
import { ModuleLink } from "@/shared/components/module-link";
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
import { TickExample } from "./tick-example";

/* The words here are examples for developers, so they are not in pt.json. */

const colours = [
  ["surface", "bg-surface"],
  ["canvas", "bg-canvas"],
  ["soft", "bg-soft"],
  ["line", "bg-line"],
  ["edge", "bg-edge"],
  ["muted", "bg-muted"],
  ["ink", "bg-ink"],
  ["accent", "bg-accent"],
  ["accent-strong", "bg-accent-strong"],
  ["danger", "bg-danger"],
  ["finance", "bg-finance"],
  ["fitness", "bg-fitness"],
  ["health", "bg-health"],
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
    <main className="@container mx-auto flex max-w-6xl flex-col gap-12 bg-surface px-5 py-8 md:px-10">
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
          <Button look="danger">Apagar conta</Button>
          <Button look="dangerMain">Apagar</Button>
          <Button look="plain">Cancelar</Button>
          <Button look="soft" href="/components">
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
          <TextField label="Nome" error="Introduz um nome." />
          <TextField label="Nome" defaultValue="Dinheiro" disabled />
          <TextField label="Endereço" value="liflow.example" readOnly />
          <TextField label="Almoço" layout="beside" placeholder="Escrever" />
          <TextField
            label="Jantar"
            layout="beside"
            grows
            defaultValue="Sopa, arroz de peixe e uma maçã"
          />
          <TextField
            label="Palavra-passe"
            link={
              <TextLink size="small" href="/components">
                Esqueceste-te da palavra-passe?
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
        <TickExample />
      </Group>

      <Group title="Page header, figure, week days and line chart">
        <div className="px-6 pt-6 md:px-9">
          <PageHeader
            title="Conta à ordem"
            detail="Banco"
            back={{ label: "Todas as contas", href: "/components" }}
            answer={{ name: "Saldo", value: "250,90 €" }}
            keepsTitle
            actions={
              <>
                <Button look="soft">Editar</Button>
                <Button>Confirmar</Button>
                <Button look="plain">Hoje</Button>
              </>
            }
            chart={
              <LineChart
                label="Dia do mês"
                points={[0, 10, 60, 80, 100].map((up, day) => ({
                  across: day * 25,
                  up,
                  name: `Dia ${day + 1}`,
                  detail: `Até aqui: ${up},00 €`,
                }))}
              />
            }
          >
            <Figures>
              <Figure name="Gasto" value="250,00 €" more="Novembro: 210,00 €" />
              <Figure
                name="Recebido"
                value="1 000,00 €"
                detail="Novembro: 900,00 €"
              />
            </Figures>
          </PageHeader>
        </div>
        <div className="px-6 pt-6 md:px-9">
          <PageHeader title="Quarta, 30 de dezembro">
            <WeekDays
              page="/fitness"
              day="2026-12-29"
              today="2026-12-30"
              done={["2026-12-28"]}
            />
          </PageHeader>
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
        <FormError>O e-mail ou a palavra-passe estão incorretos.</FormError>
        <div>
          <TextLink href="/components">Voltar ao início de sessão</TextLink>
        </div>
      </Group>

      <Group title="Card, section, list row and module link">
        <CardGrid layout="many">
          <Card title="A seguir" value="55,00 €">
            <ul>
              <ListRow title="Internet" detail="2 jan" value="30,00 €" />
              <ListRow title="Ginásio" detail="5 jan" value="25,00 €" />
              <ListRow title="Um nome muito comprido que passa para a linha de baixo" />
            </ul>
          </Card>
          <Card
            title="Os teus dados"
            actions={<Button look="soft">Exportar</Button>}
          >
            <p className="text-muted">Exporta uma cópia de tudo.</p>
          </Card>
          <Card title="Finanças">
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
                  <Button look="soft" href="/components">
                    Registar
                  </Button>
                }
              />
              <ListRow title="Listas" detail="3 abertas" href="/components" />
            </ul>
          </Card>
          <Card title="Casa" href="/components" opensWhole>
            <ul>
              <ListRow title="20%" progress={0.2} />
              <ListRow
                title="Compras"
                detail="4,90 € acima do limite"
                isWrong
                value="34,90 €"
              />
              <ListRow title="Ordenado" value="+250,90 €" isGood />
            </ul>
          </Card>
          <Card title="Movimentos" hasParts>
            <CardPart title="Quarta, 30 de dezembro" value="-32,95 €">
              <ul>
                <ListRow title="Almoço" value="-9,80 €" />
                <ListRow title="Supermercado" value="-23,15 €" />
              </ul>
            </CardPart>
          </Card>
          <Card title="Módulos">
            <ul>
              <ModuleLink
                name="Finanças"
                colour="finance"
                icon="wallet"
                href="/components"
                detail="livre este mês"
                value="250,90 €"
              />
            </ul>
          </Card>
          <Card
            title="Carteira"
            about={{
              picture: <Tile icon="wallet" colour="orange" />,
              detail: "Dinheiro",
            }}
            value="98,50 €"
            href="/components"
            opensWhole
            isShortOnPhone
          >
            <ul>
              <ListRow title="Café" value="-1,50 €" />
            </ul>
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
          <WeekButtons page="/fitness" day="2026-12-15" today="2026-12-30" />
        </div>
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
          title="Página não encontrada"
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
