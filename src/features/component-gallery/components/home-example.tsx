import { HomeView } from "@/features/home/components/home-view";
import { finance } from "@/modules/finance/module";
import type { ModuleHome } from "@/shared/module";

const home: ModuleHome = {
  toLog: [
    {
      title: "Ginásio, 29,90 €",
      detail: "Previsto para hoje. Já saiu da conta?",
      action: { label: "Confirmar", href: "/components" },
    },
  ],
  logged: [{ title: "Almoço", detail: "Restaurantes", value: "9,80 €" }],
  next: [{ title: "Renda", detail: "sexta, 1 jan", value: "350,00 €" }],
  line: {
    value: "212,60 €",
    detail: "livres até dia 31, ou 106,30 € por dia",
  },
};

/** Início on a day with something in every list. */
export function HomeExample() {
  return (
    <HomeView
      today={new Date("2026-12-30T12:00:00Z")}
      blocks={[{ module: finance, home }]}
    />
  );
}
