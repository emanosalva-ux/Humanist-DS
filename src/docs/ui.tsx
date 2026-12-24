import type { ReactNode } from "react";

/** Aviso destacado: fondo neutro, sin borde, con el icono `info` de Lucide a la izquierda. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="docs-callout sb-unstyled my-4 flex gap-3 rounded-md bg-surface p-4 text-sm text-default">
      {/* El trazado de Lucide va aquí: la documentación no instala su paquete por un solo icono. */}
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-caption">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
      <div className="min-w-0">
        <p className="mb-1 font-bold text-default">{title}</p>
        <div className="space-y-2">{children}</div>
      </div>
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
      <p className="font-bold text-base text-default">{title}</p>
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
      className={`${base} hover:border-default-hover`}
    >
      {body}
    </a>
  ) : (
    <div className={base}>{body}</div>
  );
}

export function SectionCards({ columns = 3, children }: { columns?: 2 | 3; children: ReactNode }) {
  return <div className={`sb-unstyled my-6 grid gap-4 ${columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>{children}</div>;
}

/** Persona del equipo en la portada: nombre y rol, sin foto. */
export function TeamMember({ name, role }: { name: string; role: string }) {
  return (
    <div>
      <p className="font-bold text-base text-default">{name}</p>
      <p className="mt-1 text-sm text-secondary">{role}</p>
    </div>
  );
}

export function Team({ children }: { children: ReactNode }) {
  return <div className="sb-unstyled my-6 grid gap-6 md:grid-cols-3">{children}</div>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-2xs border border-subtle bg-surface px-1 font-mono text-xs text-default">{children}</code>;
}

/** Tabla de la documentación. Su diseño (.docs-table) vive en .storybook/docs.css, con el de las tablas de markdown. */
export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="sb-unstyled my-4 overflow-x-auto">
      <table className="docs-table text-default">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export const Td = ({ children, className = "" }: { children?: ReactNode; className?: string }) => (
  <td className={`align-middle ${className}`}>{children}</td>
);
