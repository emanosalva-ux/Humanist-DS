import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { Icon } from "../components/Icon/Icon";
import { Text } from "../components/Text/Text";
import { SECTIONS } from "./sections";

/** Aviso destacado: fondo neutro, sin borde, con el icono `info` de Lucide a la izquierda. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="sb-unstyled my-4 flex gap-3 rounded-md bg-surface p-4 text-sm text-default">
      <Info className="size-5 shrink-0 text-caption" />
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
 * El icono y el color salen de `SECTIONS`, por su título.
 */
export function SectionCard({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  const section = SECTIONS[title];
  const body = (
    <>
      {section && (
        <div className={`mb-3 flex size-11 items-center justify-center rounded-sm ${section.tile}`}>
          <Icon icon={section.icon} size="lg" />
        </div>
      )}
      <Text as="p" weight="bold" foreground={section?.foreground ?? "default"}>{title}</Text>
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
      className={`${base} transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none`}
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
      <p className="mt-1 text-sm text-caption">{role}</p>
    </div>
  );
}

export function Team({ children }: { children: ReactNode }) {
  return <div className="sb-unstyled my-6 grid gap-6 md:grid-cols-3">{children}</div>;
}

/** Código en línea. Su diseño vive en .storybook/docs.css, con el del código de markdown. */
export function Code({ children }: { children: ReactNode }) {
  return <code>{children}</code>;
}

/** Tabla de la documentación. Su diseño (.docs-table) vive en .storybook/docs.css, con el de las tablas de markdown. */
export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="sb-unstyled my-6 overflow-x-auto">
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
