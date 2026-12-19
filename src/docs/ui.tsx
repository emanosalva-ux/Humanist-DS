import type { ReactNode } from "react";

/** Aviso destacado: superficie neutra con una barra de acento a la izquierda. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="sb-unstyled my-4 rounded-md border border-l-4 border-default border-l-accent-primary bg-surface px-4 py-3 text-sm text-default">
      <p className="mb-1 font-bold text-heading">{title}</p>
      <div className="space-y-2">{children}</div>
    </aside>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-xs bg-surface px-1 py-0.5 font-mono text-xs text-default">{children}</code>;
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="sb-unstyled my-4 overflow-x-auto rounded-md border border-default">
      <table className="w-full border-collapse text-left text-sm text-default">
        <thead className="bg-surface">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 text-xs font-bold text-secondary">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-caption">{children}</tbody>
      </table>
    </div>
  );
}

export const Td = ({ children, className = "" }: { children?: ReactNode; className?: string }) => (
  <td className={`px-3 py-2 align-middle ${className}`}>{children}</td>
);
