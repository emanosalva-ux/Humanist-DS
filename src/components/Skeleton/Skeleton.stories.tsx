import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton, SkeletonGroup } from "./Skeleton";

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

/** Las tres formas, con su radio por regla: texto `rounded-xs`, bloque `rounded-sm`, círculo `rounded-full`. */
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

/** Una tarjeta en carga, sobre `surface`. El skeleton reproduce la forma del contenido final. */
export const Card: Story = {
  render: () => (
    <SkeletonGroup label="Cargando perfil" className="w-full max-w-overlay-sm space-y-4 rounded-md bg-surface p-6">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" className="size-10" />
        <div className="flex-1 space-y-2">
          <Skeleton shape="text" className="w-1/2" />
          <Skeleton shape="text" className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton shape="rect" className="h-24 w-full" />
      <div className="space-y-2">
        <Skeleton shape="text" className="w-full" />
        <Skeleton shape="text" className="w-full" />
        <Skeleton shape="text" className="w-3/4" />
      </div>
    </SkeletonGroup>
  ),
};

/** Una lista: todos los bloques barren sincronizados, aunque sean muchos. */
export const List: Story = {
  render: () => (
    <SkeletonGroup label="Cargando mensajes" className="w-full max-w-overlay-md divide-y divide-default rounded-md border border-default bg-raised">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 p-4">
          <Skeleton shape="circle" className="size-8" />
          <div className="flex-1 space-y-2">
            <Skeleton shape="text" className="w-1/3" />
            <Skeleton shape="text" className="h-3 w-5/6" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  ),
};
