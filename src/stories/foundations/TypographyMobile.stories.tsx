import type { Meta, StoryObj } from "@storybook/react-vite";

/**
 * Muestra la escala con las CLASES reales de Tailwind. Cambia el viewport de la
 * barra (Mobile / Desktop) para ver cómo se aplican los valores de la 5.9 de
 * theme.css bajo 640px.
 */
function Specimen() {
  return (
    <div className="space-y-4 bg-page-1 p-6 text-default">
      <h1 className="text-h1 text-heading">text-h1 · Título principal</h1>
      <h2 className="text-h2 text-heading">text-h2 · Título secundario</h2>
      <p className="text-5xl font-bold text-heading">text-5xl</p>
      <p className="text-4xl font-bold text-heading">text-4xl</p>
      <p className="text-3xl font-bold text-heading">text-3xl</p>
      <p className="text-2xl font-semibold text-heading">text-2xl</p>
      <p className="text-xl font-semibold text-heading">text-xl</p>
      <p className="text-lg font-medium">text-lg</p>
      <p className="text-base">text-base · Cuerpo de 16px: no cambia en mobile.</p>
      <p className="text-sm">text-sm · Texto de interfaz de 14px.</p>
      <p className="text-xs text-caption">text-xs · Pie o leyenda de 12px.</p>
      <div className="flex flex-wrap gap-4 text-base text-heading">
        <span className="font-normal">font-normal</span>
        <span className="font-medium">font-medium</span>
        <span className="font-semibold">font-semibold</span>
        <span className="font-bold">font-bold</span>
        <span className="font-extrabold">font-extrabold</span>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Tipografía Mobile",
  component: Specimen,
  tags: ["!autodocs"],
} satisfies Meta<typeof Specimen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = { globals: { viewport: { value: "desktop", isRotated: false } } };
export const Mobile: Story = { globals: { viewport: { value: "mobile", isRotated: false } } };
