import { useTranslations } from "next-intl";
import { shortestPassword, type AuthProblem } from "../domain/problems";

export function useProblemText() {
  const t = useTranslations("auth.problems");

  return (problem: AuthProblem | null) =>
    problem ? t(problem, { count: shortestPassword }) : undefined;
}
