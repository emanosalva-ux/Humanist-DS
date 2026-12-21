import type { ReactNode } from "react";

/** Aviso destacado: fondo y borde azules (feedback info y acento azul). */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="sb-unstyled my-4 rounded-md border border-accent-blue bg-feedback-info px-4 py-3 text-sm text-default">
      <p className="mb-1 font-bold text-heading">{title}</p>
      <div className="space-y-2">{children}</div>
    </aside>
  );
}

/**
 * Tarjeta de sección para la portada. Provisional: se reemplaza cuando el
 * sistema tenga su propio componente de tarjeta. Sin href, no es enlace.
 */
export function SectionCard({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  const body = (
    <>
      <p className="font-bold text-base text-heading">{title}</p>
      {/* div y no p: MDX ya envuelve el texto en un <p>. */}
      <div className="mt-3 text-sm text-secondary [&_p]:m-0 [&_p]:text-secondary">{children}</div>
    </>
  );
  const base = "block rounded-lg border border-default p-6 no-underline";
  return href ? (
    <a
      href={href}
      // La página vive en un iframe: se navega en la ventana de Storybook, como los enlaces del MDX.
      onClick={(e) => {
        e.preventDefault();
        window.top!.location.search = href.replace(/^\?/, "");
      }}
      className={`${base} hover:border-action-secondary-hover`}
    >
      {body}
    </a>
  ) : (
    <div className={base}>{body}</div>
  );
}

export function SectionCards({ children }: { children: ReactNode }) {
  return <div className="sb-unstyled my-6 grid gap-4 sm:grid-cols-3">{children}</div>;
}

/** Persona del equipo en la portada: nombre y rol, sin foto. */
export function TeamMember({ name, role }: { name: string; role: string }) {
  return (
    <div>
      <p className="font-bold text-base text-heading">{name}</p>
      <p className="mt-1 text-sm text-secondary">{role}</p>
    </div>
  );
}

export function Team({ children }: { children: ReactNode }) {
  return <div className="sb-unstyled my-6 grid gap-6 sm:grid-cols-3">{children}</div>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-2xs border border-caption bg-surface px-1 py-0.5 font-mono text-xs text-default">{children}</code>;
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
