import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type AuthPageProps = {
  title: string;
  intro?: string;
  children: ReactNode;
};

/** The page around every form that opens without a session. A card, from a tablet up. */
export function AuthPage({ title, intro, children }: AuthPageProps) {
  const app = useTranslations("app");

  return (
    <main className="flex min-h-dvh flex-col items-center px-5 pt-16 pb-8 md:justify-center md:bg-soft md:pt-8">
      <div className="w-full max-w-sm md:max-w-md md:rounded-lg md:border md:border-line md:bg-surface md:p-9">
        <div className="text-center">
          <p className="mb-4 text-lg font-semibold text-accent">
            {app("name")}
          </p>
          <h1 className="text-xl font-medium">{title}</h1>
          {intro && <p className="mt-2 text-muted">{intro}</p>}
        </div>
        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}
