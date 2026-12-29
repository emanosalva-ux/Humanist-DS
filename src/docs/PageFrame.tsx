/**
 * Cabecera y footer comunes de las páginas de la documentación.
 * Cabecera: título y descripción de una o dos frases. Footer: una invitación a
 * aportar y una card que lleva a Contributing.
 */
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Text } from "../components/Text/Text";
import { SECTIONS } from "./sections";
import { docsHref } from "./storybook-id";
import { pageById, pageName, pageSection } from "./pages";

/** La página que se está viendo, por el id de la URL del iframe de Storybook. */
function currentPage() {
  const id = new URLSearchParams(window.location.search).get("id") ?? "";
  return pageById(id);
}

/** Escribe el alto del elemento en una variable CSS: el índice de la página (docs.css) va entre la cabecera y el footer. */
function usePublishedHeight<T extends HTMLElement>(name: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty(name, `${ref.current?.offsetHeight ?? 0}px`));
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      root.style.removeProperty(name);
    };
  }, [name]);
  return ref;
}

/** Enlace a otra página: navega en la ventana de Storybook, como los enlaces del MDX. */
function PageLink({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  const href = docsHref(title);
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        window.top!.location.search = href.replace(/^\?/, "");
      }}
      className={className}
    >
      {children}
    </a>
  );
}

/**
 * Carpeta principal, con su color de `SECTIONS`, título y descripción. El título es el de la página; `title` lo cambia (Welcome
 * muestra «Humanist»). `toc={false}` quita el índice «En esta página» y `toc="sections"` lo deja solo
 * con las secciones (h2), para páginas con muchas subsecciones (docs.css).
 */
export function PageHeader({ title, toc = true, children }: { title?: string; toc?: boolean | "sections"; children: ReactNode }) {
  const ref = usePublishedHeight<HTMLElement>("--docs-header-height");
  const pageTitle = currentPage()?.title ?? "";
  const heading = title ?? pageName(pageTitle);
  const section = pageSection(pageTitle);
  return (
    // page-header (docs.css): banda de borde a borde, separada del contenido por una línea.
    <header ref={ref} className="page-header" data-toc={toc}>
      {section && (
        <div className="sb-unstyled">
          <Text as="p" size="xs" weight="bold" foreground={SECTIONS[section]?.foreground ?? "caption"}>{section}</Text>
        </div>
      )}
      <h1>{heading}</h1>
      {/* La descripción es un párrafo normal: MDX ya la envuelve en un <p>. */}
      {children}
    </header>
  );
}

/**
 * `related`: títulos de otras páginas sobre lo mismo (`Foundations/Colors`). No se ven en el footer: el servidor MCP
 * se los da a los agentes de IA al leer la página (`src/mcp/docs.ts`).
 */
export function PageFooter(_props: { related?: string[] }) {
  const ref = usePublishedHeight<HTMLElement>("--docs-footer-height");
  // En Contributing, la card llevaría a la misma página.
  if (currentPage()?.title === "Contributing") return null;
  return (
    // page-footer (docs.css): banda de borde a borde, pegada al final de la página.
    <footer ref={ref} className="sb-unstyled page-footer mt-16 bg-surface py-12 text-base text-default">
      <div className="grid gap-8 md:grid-cols-3">
        <div>
          <p className="text-h2 text-default">¿Algo que aportar a Humanist?</p>
          <p className="mt-2 text-secondary">Cuéntanos lo que tienes en mente</p>
        </div>
        <PageLink
          title="Contributing"
          className="flex flex-col rounded-lg border border-default bg-surface p-6 no-underline transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none md:col-span-2"
        >
          <span className="font-bold text-default">Contributing</span>
          <span className="mt-2 text-secondary">Cómo reportar lo que falta o proponer un cambio</span>
          <span className="mt-6 self-end text-default">Abrir →</span>
        </PageLink>
      </div>
    </footer>
  );
}
