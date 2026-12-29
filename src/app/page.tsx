import { useTranslations } from "next-intl";

export default function HomePage() {
  const app = useTranslations("app");
  const home = useTranslations("home");

  return (
    <main className="grid min-h-dvh place-content-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-semibold">{app("name")}</h1>
      <p className="text-slate-600">{home("underConstruction")}</p>
    </main>
  );
}
