import { useTranslations } from "next-intl";
import { logOut } from "@/features/auth/actions/session";
import { Button } from "@/shared/components/button";

export default function HomePage() {
  const app = useTranslations("app");
  const auth = useTranslations("auth");
  const home = useTranslations("home");

  return (
    <main className="grid min-h-dvh place-content-center gap-2 p-6 text-center">
      <h1 className="text-xl font-medium">{app("name")}</h1>
      <p className="text-muted">{home("underConstruction")}</p>
      <form action={logOut} className="mt-4">
        <Button type="submit" look="soft">
          {auth("logOut")}
        </Button>
      </form>
    </main>
  );
}
