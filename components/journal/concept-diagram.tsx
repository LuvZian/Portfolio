type Step = { label: string; note?: string };
type Diagram =
  | { kind: "map"; title: string; columns: [string, string]; rows: { left: string[]; right: string }[] }
  | { kind: "packet"; title: string; directions: [string, string]; rows: { label: string; parts: string[] }[] }
  | { kind: "flow"; title: string; steps: Step[] }
  | { kind: "sequence"; title: string; participants: [string, string]; steps: (Step & { from: "left" | "right"; lost?: boolean })[]; outcome?: string };

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

const text = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

function list<T>(value: unknown, item: (entry: unknown) => entry is T): value is T[] {
  return Array.isArray(value) && value.length > 0 && value.every(item);
}

function pair(value: unknown): value is [string, string] {
  return list(value, text) && value.length === 2;
}

function step(value: unknown): value is Step {
  return record(value) && text(value.label) && (value.note === undefined || text(value.note));
}

function isDiagram(value: unknown): value is Diagram {
  if (!record(value) || !text(value.title)) return false;
  switch (value.kind) {
    case "map":
      return pair(value.columns) && list(value.rows, (row): row is { left: string[]; right: string } =>
        record(row) && list(row.left, text) && text(row.right));
    case "packet":
      return pair(value.directions) && list(value.rows, (row): row is { label: string; parts: string[] } =>
        record(row) && text(row.label) && list(row.parts, text));
    case "flow":
      return list(value.steps, step);
    case "sequence":
      return pair(value.participants) && (value.outcome === undefined || text(value.outcome)) &&
        list(value.steps, (row): row is Step & { from: "left" | "right"; lost?: boolean } =>
          record(row) && (row.from === "left" || row.from === "right") &&
          (row.lost === undefined || typeof row.lost === "boolean") && step(row));
    default:
      return false;
  }
}

function mapping(diagram: Extract<Diagram, { kind: "map" }>) {
  return <table className="concept-map">
    <thead><tr>{diagram.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{diagram.rows.map(({ left, right }, index) => <tr key={right} data-tone={index % 4}>
      <td><ul role="list">{left.map(layer => <li key={layer}>{layer}</li>)}</ul></td>
      <td>{right}</td>
    </tr>)}</tbody>
  </table>;
}

function packet(diagram: Extract<Diagram, { kind: "packet" }>) {
  const parts = new Map([...new Set(diagram.rows.flatMap(row => row.parts))].map((part, index) => [part, index % 4]));
  return <>
    <div className="concept-directions"><span>↓ {diagram.directions[0]}</span><span>↑ {diagram.directions[1]}</span></div>
    <ol className="concept-packets" role="list">{diagram.rows.map(({ label, parts: fields }) => <li key={label}>
      <strong>{label}</strong>
      <ul role="list">{fields.map((field, index) => <li key={index} data-tone={parts.get(field)}>{field}</li>)}</ul>
    </li>)}</ol>
  </>;
}

function flow(diagram: Extract<Diagram, { kind: "flow" }>) {
  return <ol className="concept-flow" role="list">{diagram.steps.map(({ label, note }, index) => <li key={index}>
    <strong>{label}</strong>{note && <span>{note}</span>}
  </li>)}</ol>;
}

function sequence(diagram: Extract<Diagram, { kind: "sequence" }>) {
  return <>
    <div className="concept-participants">
      {diagram.participants.map(participant => <strong key={participant}>{participant}</strong>)}
    </div>
    <ol className="concept-sequence" role="list">{diagram.steps.map(({ label, note, from, lost }, index) => <li key={index}
      data-from={from} data-lost={lost || undefined}>
      <span className="sr-only">{diagram.participants[from === "left" ? 0 : 1]} → {diagram.participants[from === "left" ? 1 : 0]}: </span>
      <strong>{label}</strong>
      <span className="concept-arrow" aria-hidden="true" />
      {note && <span>{note}</span>}
    </li>)}</ol>
    {diagram.outcome && <p className="concept-outcome">{diagram.outcome}</p>}
  </>;
}

export function ConceptDiagram({ source }: { source: string }) {
  let diagram: unknown;
  try { diagram = JSON.parse(source); } catch { return <pre>{source}</pre>; }
  if (!isDiagram(diagram)) return <pre>{source}</pre>;

  return <figure className="journal-concept" data-kind={diagram.kind}>
    <figcaption>{diagram.title}</figcaption>
    {diagram.kind === "map" && mapping(diagram)}
    {diagram.kind === "packet" && packet(diagram)}
    {diagram.kind === "flow" && flow(diagram)}
    {diagram.kind === "sequence" && sequence(diagram)}
  </figure>;
}
