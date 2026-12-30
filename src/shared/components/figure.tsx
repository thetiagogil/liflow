type FigureProps = {
  name: string;
  value: string;
  /** Something to compare it with. */
  detail?: string;
};

/** A number and what it means. Goes inside a `dl`. */
export function Figure({ name, value, detail }: FigureProps) {
  return (
    <div>
      <dt className="text-sm text-muted">{name}</dt>
      <dd className="text-xl font-medium">{value}</dd>
      {detail && <dd className="text-sm text-muted">{detail}</dd>}
    </div>
  );
}
