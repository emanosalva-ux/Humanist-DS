import { Component, type ReactNode, useId, useMemo, useState } from "react";
import { composeStory } from "@storybook/react-vite";
import { type CatalogItem, type CsfModule, catalogItems, searchCatalog } from "./component-catalog";

// Todas las stories del proyecto; catalogItems se queda con las de Components/ y Text/.
const modules = import.meta.glob<CsfModule>("../**/*.stories.tsx", { eager: true });

/** Buscador de componentes: un campo y una tarjeta por componente, con su vista previa. */
export function Catalog() {
  const items = useMemo(() => catalogItems(modules), []);
  const [query, setQuery] = useState("");
  const results = searchCatalog(items, query);
  const inputId = useId();

  return (
    <div className="sb-unstyled my-6">
      <label htmlFor={inputId} className="mb-2 block text-sm font-bold text-default">
        Buscar componentes
      </label>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Nombre o para qué sirve"
        className="w-full rounded-sm border border-action-default bg-surface px-4 py-2 text-base text-default placeholder:text-placeholder focus:outline-none focus:ring-2 focus:ring-focus"
      />
      <p role="status" className="mt-2 text-xs text-caption">
        {results.length === 1 ? "1 componente" : `${results.length} componentes`}
      </p>

      {results.length ? (
        <ul className="mt-6 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <CatalogCard key={item.title} item={item} />
          ))}
        </ul>
      ) : (
        <Empty title="No hay resultados" text="Prueba con otra búsqueda." />
      )}
    </div>
  );
}

/** Tarjetas de otros componentes, por nombre y en ese orden: `names="Text, Heading"`. */
export function RelatedComponents({ names }: { names: string }) {
  const items = catalogItems(modules);
  const related = names.split(",").flatMap((n) => items.find((i) => i.name === n.trim()) ?? []);
  return (
    <ul className="sb-unstyled my-6 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {related.map((item) => (
        <CatalogCard key={item.title} item={item} as="h3" />
      ))}
    </ul>
  );
}

function CatalogCard({ item, as: Title = "h2" }: { item: CatalogItem; as?: "h2" | "h3" }) {
  return (
    <li className="m-0">
      {/* La vista previa es solo para mirar: inert la saca del orden de Tab y del lector de pantalla. */}
      <div
        inert
        className="flex aspect-video items-center justify-center overflow-hidden rounded-md border border-default bg-page-1 p-4"
      >
        <Preview item={item} />
      </div>
      <Title className="mt-3 text-base font-extrabold">
        <a
          href={item.href}
          // La página vive en un iframe: se navega en la ventana de Storybook, como los enlaces del MDX.
          onClick={(e) => {
            e.preventDefault();
            window.top!.location.search = item.href.replace(/^\?/, "");
          }}
          className="rounded-2xs text-action-link no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
        >
          {item.name}
        </a>
      </Title>
      {item.description && <p className="mt-1 text-sm text-secondary">{item.description}</p>}
    </li>
  );
}

function Preview({ item }: { item: CatalogItem }) {
  const story = item.previewExport ? item.module[item.previewExport] : undefined;
  if (!story || !item.module.default) return null;
  const Story = composeStory(story as Parameters<typeof composeStory>[0], item.module.default as Parameters<typeof composeStory>[1]);
  return (
    <PreviewBoundary>
      <Story />
    </PreviewBoundary>
  );
}

/** Si la story de un componente falla, la tarjeta se queda sin vista previa y el resto del catálogo sigue. */
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="sb-unstyled my-6 rounded-md border border-default bg-surface p-6">
      <p className="text-base font-bold text-heading">{title}</p>
      <p className="mt-1 text-sm text-secondary">{text}</p>
    </div>
  );
}
