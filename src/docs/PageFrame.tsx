/**
 * Cabecera y footer comunes de las páginas de la documentación.
 * Cabecera: título y descripción de una o dos frases. Footer: Siguiente,
 * Relacionadas, ¿Falta algo? y Ver el código en GitHub.
 */
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { docsHref } from "./storybook-id";
import { REPO_URL, findPage, nextPage, pageById, pageName } from "./pages";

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
 * Título y descripción. El título es el de la página; `title` lo cambia (Welcome
 * muestra «Humanist DS»). El estado de los componentes está en PENDIENTES.md.
 */
export function PageHeader({ title, children }: { title?: string; children: ReactNode }) {
  const ref = usePublishedHeight<HTMLElement>("--docs-header-height");
  const heading = title ?? pageName(currentPage()?.title ?? "");
  return (
    // page-header (docs.css): banda de borde a borde, separada del contenido por una línea.
    <header ref={ref} className="page-header">
      <h1>{heading}</h1>
      {/* La descripción es un párrafo normal: MDX ya la envuelve en un <p>. */}
      {children}
    </header>
  );
}

/** `related`: títulos de otras páginas sobre lo mismo (`Foundations/Colors`). */
export function PageFooter({ related = [] }: { related?: string[] }) {
  const ref = usePublishedHeight<HTMLElement>("--docs-footer-height");
  const page = currentPage();
  if (!page) return null;
  const next = nextPage(page.title);
  const links = related.filter((t) => findPage(t));
  const link = "text-link underline";
  const card =
    "flex flex-col rounded-lg border border-default bg-primary p-6 no-underline hover:border-default-hover";
  return (
    // page-footer (docs.css): banda de borde a borde, pegada al final de la página.
    <footer ref={ref} className="sb-unstyled page-footer mt-16 bg-surface py-12 text-base text-default">
      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-6">
          {page.title !== "Contributing" && (
            <div>
              <p className="text-h2 text-default">¿Falta algo?</p>
              <p className="mt-2 text-secondary">
                Cuéntalo como explica{" "}
                <PageLink title="Contributing" className={link}>
                  Contributing
                </PageLink>
                .
              </p>
            </div>
          )}
          {links.length > 0 && (
            <nav aria-label="Páginas relacionadas">
              <p className="font-bold text-default">Relacionadas</p>
              <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {links.map((t) => (
                  <li key={t}>
                    <PageLink title={t} className={link}>
                      {pageName(t)}
                    </PageLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
          {next && (
            <PageLink title={next.title} className={card}>
              <span className="font-bold text-default">Siguiente</span>
              <span className="mt-2 text-secondary">{pageName(next.title)}</span>
              <span className="mt-6 self-end text-default">Abrir →</span>
            </PageLink>
          )}
          <a href={`${REPO_URL}/blob/main/${page.file}`} target="_blank" rel="noopener noreferrer" className={card}>
            <span className="font-bold text-default">GitHub</span>
            <span className="mt-2 text-secondary">El código de esta página</span>
            <span className="mt-6 self-end text-default">Ver el código ↗</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
