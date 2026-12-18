import type { Meta, StoryObj } from "@storybook/react-vite";

/** Comprueba en pantalla que las utilidades de Humanist existen tras reiniciar --color-*. */
function Utilities() {
  return (
    <div className="space-y-6 bg-page-1 p-6 text-default">
      <button type="button" className="rounded-md bg-transparent px-4 py-2 text-sm font-medium text-action-default ring-2 ring-focus">
        ring-focus + bg-transparent
      </button>
      <ul className="divide-y divide-default rounded-md border border-default bg-raised text-sm">
        <li className="p-3">divide-default</li>
        <li className="p-3">border-default</li>
      </ul>
      <svg width="96" height="32" role="img" aria-label="Series de gráfico">
        <rect width="44" height="32" className="fill-chart-green stroke-chart-green-active" strokeWidth="2" />
        <rect x="52" width="44" height="32" className="fill-chart-primary-3" />
      </svg>
      <div className="max-w-content-sm rounded-md bg-surface p-4 shadow-elevation-2 text-sm">max-w-content-sm + shadow-elevation-2</div>
    </div>
  );
}

const meta = {
  title: "Foundations/Verificación de utilidades",
  component: Utilities,
  tags: ["!autodocs"],
} satisfies Meta<typeof Utilities>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
