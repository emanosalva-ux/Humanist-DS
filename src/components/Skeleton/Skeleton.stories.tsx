import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Skeleton, SkeletonGroup, SkeletonText, SKELETON_DELAY_MS, useSkeleton } from "./Skeleton";

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  args: { shape: "rect", className: "h-24 w-full max-w-overlay-xs" },
  argTypes: {
    shape: { control: "inline-radio", options: ["text", "rect", "circle"] },
    className: { control: "text", description: "Tamaño con clases de Humanist (`h-*`, `w-*`, `size-*`)." },
  },
  decorators: [(Story) => <div className="bg-page-1 p-6">{Story()}</div>],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Un bloque. Cambia la forma y el tamaño en los controles. */
export const Playground: Story = {};

/** Las tres formas del primitivo, con su radio por regla: texto `rounded-xs`, bloque `rounded-sm`, círculo `rounded-full`. */
export const Shapes: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Skeleton shape="circle" className="size-10" />
      <Skeleton shape="rect" className="h-16 w-24" />
      <div className="w-full max-w-overlay-xs space-y-2">
        <Skeleton shape="text" className="w-full" />
        <Skeleton shape="text" className="w-2/3" />
      </div>
    </div>
  ),
};

/**
 * `SkeletonText` junto al texto real de cada estilo: el bloque mide lo mismo
 * que el párrafo, así que al llegar el contenido no hay salto.
 */
export const Text: Story = {
  render: () => (
    <div className="grid max-w-content-sm grid-cols-2 items-start gap-x-8 gap-y-6">
      {(["xs", "sm", "base", "lg"] as const).map((size) => (
        <div key={size} className="contents">
          <SkeletonText size={size} lines={2} />
          <p className={`text-${size} text-default`}>
            Texto en <code>text-{size}</code>: dos líneas que ocupan exactamente el mismo alto que su skeleton.
          </p>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Cada fila mide el alto de línea del estilo y la barra, ≈ su tamaño de letra.
    const expected = { xs: [16, 12], sm: [20, 12], base: [24, 16], lg: [28, 20] } as const;
    const rows = canvasElement.querySelectorAll<HTMLElement>("[aria-hidden] > div");
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const size = row.className.match(/text-(xs|sm|base|lg)/)?.[1] as keyof typeof expected;
      const bar = row.querySelector<HTMLElement>(".hds-skeleton")!;
      expect(row.getBoundingClientRect().height, `fila ${size}`).toBe(expected[size][0]);
      expect(bar.getBoundingClientRect().height, `barra ${size}`).toBe(expected[size][1]);
    }
  },
};

/** Una tarjeta en carga, sobre `surface`. El skeleton reproduce la forma del contenido final. */
export const Card: Story = {
  render: () => (
    <SkeletonGroup label="Cargando perfil" className="w-full max-w-overlay-sm space-y-4 rounded-md bg-surface p-6">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" className="size-10" />
        <div className="flex-1">
          <SkeletonText lines={1} className="w-1/2" />
          <SkeletonText lines={1} size="sm" className="w-1/3" />
        </div>
      </div>
      <Skeleton shape="rect" className="h-24 w-full" />
      <SkeletonText lines={3} />
    </SkeletonGroup>
  ),
};

/** Receta · lista. Todos los bloques barren sincronizados, aunque sean muchos. */
export const List: Story = {
  render: () => (
    <SkeletonGroup label="Cargando mensajes" className="w-full max-w-overlay-md divide-y divide-default rounded-md border border-default bg-raised">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 p-4">
          <Skeleton shape="circle" className="size-8" />
          <div className="flex-1">
            <SkeletonText lines={1} size="sm" className="w-1/3" />
            <SkeletonText lines={1} size="xs" className="w-5/6" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  ),
};

/** Receta · tabla. Cabecera real (no carga) y filas con el ancho de cada columna. */
export const Table: Story = {
  render: () => (
    <SkeletonGroup label="Cargando pedidos" className="w-full max-w-content-sm overflow-hidden rounded-md border border-default bg-raised">
      <div className="grid grid-cols-4 gap-4 border-b border-default px-4 py-3 text-sm font-semibold text-heading">
        <span>Cliente</span>
        <span>Fecha</span>
        <span>Estado</span>
        <span className="text-right">Importe</span>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="grid grid-cols-4 items-center gap-4 border-b border-default px-4 py-3 last:border-b-0">
          <SkeletonText lines={1} size="sm" className="w-3/4" />
          <SkeletonText lines={1} size="sm" className="w-1/2" />
          <Skeleton shape="rect" className="h-6 w-1/2 rounded-full" />
          <SkeletonText lines={1} size="sm" className="ml-auto w-1/3" />
        </div>
      ))}
    </SkeletonGroup>
  ),
};

/** Receta · página. Primera carga: la estructura (sidebar, cabecera) es real; solo carga el contenido. */
export const Page: Story = {
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <div className="bg-page-2">{Story()}</div>],
  render: () => (
    <div className="flex">
      <nav className="w-sidebar shrink-0 space-y-1 p-4 text-sm text-default">
        {["Inicio", "Pedidos", "Clientes", "Ajustes"].map((item) => (
          <div key={item} className="rounded-sm px-3 py-2">{item}</div>
        ))}
      </nav>
      <main className="flex-1 bg-page-1 p-8">
        <h1 className="mb-6 text-h1 text-heading">Pedidos</h1>
        <SkeletonGroup label="Cargando pedidos" className="grid grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3 rounded-md bg-surface p-4">
              <SkeletonText lines={1} size="sm" className="w-1/2" />
              <SkeletonText lines={1} size="lg" className="w-2/3" />
            </div>
          ))}
          <div className="col-span-3 space-y-4 rounded-md bg-surface p-6">
            <Skeleton shape="rect" className="h-24 w-full" />
            <SkeletonText lines={4} />
          </div>
        </SkeletonGroup>
      </main>
    </div>
  ),
};

/* ── Comportamiento en el tiempo ───────────────────────────────────────── */

function Profile({ loadMs }: { loadMs: number }) {
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const phase = useSkeleton(loading);
  const load = () => {
    setLoaded(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setLoaded(true);
    }, loadMs);
  };
  return (
    <div className="max-w-overlay-sm space-y-4">
      <button type="button" onClick={load} className="rounded-sm border border-default px-4 py-2 text-sm text-action-default">
        Cargar ({loadMs} ms)
      </button>
      <div aria-busy={loading} className="rounded-md bg-surface p-6">
        {phase === "content" ? (
          loaded ? (
            <p className="text-base text-default">Ana Pérez · Diseño de producto. Perfil cargado.</p>
          ) : (
            <p className="text-sm text-caption">Pulsa el botón para cargar.</p>
          )
        ) : (
          <SkeletonGroup label="Cargando perfil" pending={phase === "pending"}>
            <SkeletonText lines={1} />
          </SkeletonGroup>
        )}
      </div>
    </div>
  );
}

/**
 * Carga rápida (100 ms): termina antes del retardo de 300 ms, así que el
 * skeleton nunca se ve. El test lo comprueba.
 */
export const FastLoad: Story = {
  render: () => <Profile loadMs={100} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button"));
    await waitFor(() => expect(canvas.getByText(/Perfil cargado/)).toBeVisible());
    // Nunca llegó a anunciarse ni a verse.
    expect(canvas.queryByRole("status")).toBeNull();
  },
};

/**
 * Carga lenta (1500 ms): el skeleton aparece a los 300 ms, se anuncia y se
 * sustituye por el contenido. El test lo comprueba.
 */
export const SlowLoad: Story = {
  render: () => <Profile loadMs={1500} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button"));
    // Durante el retardo, sin anuncio.
    expect(canvas.queryByRole("status")).toBeNull();
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Cargando perfil"), {
      timeout: SKELETON_DELAY_MS + 500,
    });
    await waitFor(() => expect(canvas.getByText(/Perfil cargado/)).toBeVisible(), { timeout: 3000 });
    expect(canvas.queryByRole("status")).toBeNull();
  },
};
