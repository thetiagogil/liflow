/** What went wrong with a whole form, above its button. Read out loud. */
export function FormError({ children }: { children?: string }) {
  return (
    <p role="alert" className="text-sm text-danger empty:hidden">
      {children}
    </p>
  );
}
