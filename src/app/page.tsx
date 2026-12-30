import { useTranslations } from "next-intl";

export default function HomePage() {
  const app = useTranslations("app");
  const home = useTranslations("home");

  return (
    <main className="grid min-h-dvh place-content-center gap-2 p-6 text-center">
      <h1 className="text-xl font-medium">{app("name")}</h1>
      <p className="text-muted">{home("underConstruction")}</p>
    </main>
  );
}
