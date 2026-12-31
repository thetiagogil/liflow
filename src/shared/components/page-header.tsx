import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type PageHeaderProps = {
  title: string;
  detail?: ReactNode;
  /** The page this one is inside of. */
  back?: { label: string; href: string };
  /** What a person can do on this page. */
  actions?: ReactNode;
  /**
   * The number that answers the page, in large. Its name takes the place of the
   * title, which is then only for screen readers, unless the title says more.
   */
  answer?: { name: string; value: string; detail?: string };
  keepsTitle?: boolean;
  /** More on the colour, such as `Figures` or a week. */
  children?: ReactNode;
  /** A line that is beside the rest on a computer and below it on a phone. */
  chart?: ReactNode;
};

/**
 * The coloured top of a page: its title or its main number, with its buttons.
 * On a phone it goes on from the menu above it, and the white page has round
 * corners below it. On a computer it is a block of its own.
 */
export function PageHeader({
  title,
  detail,
  back,
  actions,
  answer,
  keepsTitle = !answer,
  children,
  chart,
}: PageHeaderProps) {
  const heading = "text-xl font-semibold wrap-anywhere";

  return (
    <div
      data-page-top
      className="relative -mx-6 -mt-6 bg-accent px-6 pt-2 pb-15 text-surface after:absolute after:inset-x-0 after:-bottom-px after:h-9 after:rounded-t-xl after:bg-surface md:-mx-9 md:-mt-0 md:mb-8 md:rounded-lg md:px-9 md:py-8 md:after:hidden"
    >
      <div
        data-on-colour
        className={
          chart
            ? "@3xl:grid @3xl:grid-cols-2 @3xl:items-end @3xl:gap-x-12"
            : undefined
        }
      >
        <div className="min-w-0">
          {back && (
            <Link
              href={back.href}
              className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-canvas underline-offset-4 hover:underline"
            >
              <Icon name="back" />
              {back.label}
            </Link>
          )}
          {/* As tall as a button, so every page starts at the same height. */}
          <div
            className={`flex min-h-11 flex-wrap items-center gap-x-4 gap-y-3 ${chart ? "justify-between @3xl:justify-start" : "justify-between"}`}
          >
            <div className="min-w-0">
              <h1 className={keepsTitle ? heading : "sr-only"}>{title}</h1>
              {!keepsTitle && (
                // The number below says it too, for screen readers.
                <p aria-hidden="true" className="text-canvas">
                  {answer?.name}
                </p>
              )}
              {detail && (
                <div className="wrap-anywhere text-canvas">{detail}</div>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-3">{actions}</div>
            )}
          </div>
          {answer && (
            <dl>
              <dt className={keepsTitle ? "mt-3 text-canvas" : "sr-only"}>
                {answer.name}
              </dt>
              <dd className="text-2xl font-semibold wrap-anywhere">
                {answer.value}
              </dd>
              {answer.detail && (
                <dd className="mt-1 text-canvas">{answer.detail}</dd>
              )}
            </dl>
          )}
          {children && <div className="mt-5">{children}</div>}
        </div>
        {chart && <div className="mt-4 min-w-0 @3xl:mt-0">{chart}</div>}
      </div>
    </div>
  );
}
