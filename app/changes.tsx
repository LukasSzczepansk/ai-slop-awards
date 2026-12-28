import { changes } from "../lib/edits";
import type { Project } from "../lib/model";

function Value({ kind, v }: { kind: string; v: string | string[] }) {
  if (kind === "cover" || kind === "images") {
    const list = ([] as string[]).concat(v);
    return list.length ? (
      <>
        {list.map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </>
    ) : (
      <>brak</>
    );
  }
  return <>{(Array.isArray(v) ? v.join(", ") : v) || "brak"}</>;
}

export function Changes({ p }: { p: Project }) {
  return (
    <dl className="diff">
      {changes(p).map((c) => (
        <div key={c.key}>
          <dt>{c.label}</dt>
          <dd className="old">
            <Value kind={c.key} v={c.before} />
          </dd>
          <dd className="new">
            <Value kind={c.key} v={c.after} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
