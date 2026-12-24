import type { Meta, StoryObj } from "@storybook/react-vite";

/** Comprueba en pantalla que las utilidades de Humanist existen tras reiniciar --color-*. */
function Utilities() {
  return (
    <div className="space-y-6 bg-primary p-6 text-default">
      <button type="button" className="rounded-md bg-transparent px-4 py-2 text-sm font-semibold text-default outline-2 outline-focus">
        outline-focus + bg-transparent
      </button>
      <ul className="divide-y divide-default rounded-md border border-default bg-raised text-sm">
        <li className="p-3">divide-default</li>
        <li className="p-3">border-default</li>
      </ul>
      <svg width="96" height="32" role="img" aria-label="Series de gráfico">
        <rect width="44" height="32" className="fill-chart-green stroke-chart-gray" strokeWidth="2" />
        <rect x="52" width="44" height="32" className="fill-chart-scale-3" />
      </svg>
      <div className="max-w-sm rounded-md bg-surface p-4 shadow-sm text-sm">max-w-sm + shadow-sm</div>
    </div>
  );
}

const meta = {
  title: "Reference/Utilities check",
  component: Utilities,
  tags: ["!autodocs"],
} satisfies Meta<typeof Utilities>;

export default meta;
export const Default: StoryObj<typeof meta> = {};
