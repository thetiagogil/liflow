/** A number and what it means. Goes inside a `dl`. */
export function Figure({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{name}</dt>
      <dd className="text-xl font-medium">{value}</dd>
    </div>
  );
}
