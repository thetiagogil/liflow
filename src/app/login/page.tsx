import { useTranslations } from "next-intl";
import { AuthPage } from "@/features/auth/components/auth-page";
import { LoginForm } from "@/features/auth/components/login-form";
import { readExamplePeople } from "@/features/auth/domain/example-people";

export default function LoginPage() {
  const t = useTranslations("auth.login");

  return (
    <AuthPage title={t("title")}>
      <LoginForm examples={readExamplePeople()} />
    </AuthPage>
  );
}
