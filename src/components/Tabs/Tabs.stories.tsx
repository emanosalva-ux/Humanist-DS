import { useState } from "react";
import { expect, fn, spyOn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Button } from "../Button/Button";
import { InputField } from "../InputField/InputField";
import { Text } from "../Text/Text";
import { Tabs } from "./Tabs";
import { TabsItem } from "./TabsItem";
import { TabsPanel } from "./TabsPanel";

const meta = preview.meta({
  title: "Components/Actions and navigation/Tabs",
  component: Tabs,
  parameters: {
    docs: { description: { component: "Organiza en pestañas secciones de contenido relacionadas y muestra una cada vez, sin salir de la pantalla." } },
  },
  args: {
    "aria-label": "Datos del usuario",
    defaultValue: "general",
    items: (
      <>
        <TabsItem value="general">General</TabsItem>
        <TabsItem value="permisos">Permisos</TabsItem>
        <TabsItem value="historial">Historial</TabsItem>
      </>
    ),
    children: [
      <TabsPanel key="general" value="general" className="pt-4"><Text as="p">Laura Méndez, enfermera jefe en la sede El Rosario.</Text></TabsPanel>,
      <TabsPanel key="permisos" value="permisos" className="pt-4"><Text as="p">Puede ver y editar las agendas de su sede.</Text></TabsPanel>,
      <TabsPanel key="historial" value="historial" className="pt-4"><Text as="p">Último ingreso: 06/11/2026, 8:30.</Text></TabsPanel>,
    ],
  },
  argTypes: {
    items: { control: false, description: "Las pestañas: `TabsItem`. Obligatoria.", table: { type: { summary: "ReactNode" } } },
    children: { control: false, description: "Los paneles: un `TabsPanel` por pestaña. Pueden ir dentro de otra caja. Con `type=\"links\"` no se usa.", table: { type: { summary: "ReactNode" } } },
    "aria-label": { control: "text", description: "Qué agrupan las pestañas. Obligatoria, salvo que haya `aria-labelledby`.", table: { type: { summary: "string" } } },
    "aria-labelledby": { control: false, description: "El `id` de un título visible que ya las nombra. Sustituye a `aria-label`.", table: { type: { summary: "string" } } },
    defaultValue: { control: false, description: "El `value` de la elegida al entrar. `Tabs` guarda después el cambio.", table: { type: { summary: "string" } } },
    value: { control: false, description: "El `value` de la elegida, si la controla la app. Sustituye a `defaultValue`.", table: { type: { summary: "string" } } },
    onValueChange: { control: false, description: "Avisa al elegir otra, con su `value`.", table: { type: { summary: "(value: string) => void" } } },
    type: { control: false, description: "`links` si cada pestaña es una ruta. Cambia el HTML, no el aspecto.", table: { type: { summary: "panels | links" }, defaultValue: { summary: "panels" } } },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
});

/** Cada pestaña muestra una sección distinta de la misma persona. */
export const Default = meta.story();

/** Una sección que estará disponible más adelante. La pantalla dice por qué. */
export const Disabled = meta.story({
  args: {
    items: (
      <>
        <TabsItem value="general">General</TabsItem>
        <TabsItem value="permisos">Permisos</TabsItem>
        <TabsItem value="historial" disabled>Historial</TabsItem>
      </>
    ),
    children: [
      <TabsPanel key="general" value="general" className="pt-4"><Text as="p">El historial aparece después del primer ingreso.</Text></TabsPanel>,
      <TabsPanel key="permisos" value="permisos" className="pt-4"><Text as="p">Puede ver y editar las agendas de su sede.</Text></TabsPanel>,
      <TabsPanel key="historial" value="historial" className="pt-4"><Text as="p">Sin ingresos.</Text></TabsPanel>,
    ],
  },
});

/** Cada pestaña abre su propia ruta. En una app, `as` recibe el enlace de su router. */
export const Links = meta.story({
  render: () => (
    <Tabs
      type="links"
      aria-label="Datos del usuario"
      items={
        <>
          <TabsItem href="#general" selected>General</TabsItem>
          <TabsItem href="#permisos">Permisos</TabsItem>
          <TabsItem href="#historial">Historial</TabsItem>
        </>
      }
    />
  ),
});

/** Si no caben, pasan a otra línea y se ven todas. */
export const Wrapped = meta.story({
  render: () => (
    <div className="w-72">
      <Tabs
        aria-label="Historia clínica de Claudia Rodríguez"
        defaultValue="antecedentes"
        items={
          <>
            <TabsItem value="antecedentes">Antecedentes</TabsItem>
            <TabsItem value="medicamentos">Medicamentos</TabsItem>
            <TabsItem value="vacunas">Vacunas</TabsItem>
            <TabsItem value="resultados">Resultados</TabsItem>
          </>
        }
      >
        <TabsPanel value="antecedentes" className="pt-4"><Text as="p">Hipertensión arterial desde 2019.</Text></TabsPanel>
        <TabsPanel value="medicamentos" className="pt-4"><Text as="p">Losartán 50 mg cada 12 horas.</Text></TabsPanel>
        <TabsPanel value="vacunas" className="pt-4"><Text as="p">Influenza, 10/08/2026.</Text></TabsPanel>
        <TabsPanel value="resultados" className="pt-4"><Text as="p">Aún no hay resultados.</Text></TabsPanel>
      </Tabs>
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <Tabs
      aria-label="Datos del usuario"
      defaultValue="general"
      items={
        <>
          <TabsItem value="general">General</TabsItem>
          <TabsItem value="permisos">Permisos</TabsItem>
        </>
      }
    >
      <TabsPanel value="general" className="pt-4"><Text size="sm">Laura Méndez</Text></TabsPanel>
      <TabsPanel value="permisos" className="pt-4"><Text size="sm">Agendas</Text></TabsPanel>
    </Tabs>
  ),
});

const onChange = fn();
const onMount = fn();

/** Avisa al montarse: así se ve cuándo se pide el contenido de un panel. */
function Section({ name }: { name: string }) {
  useState(() => onMount(name));
  return <InputField label={`Nota de ${name}`} />;
}

const line = (element: Element) => getComputedStyle(element, "::after");

/** Medidas, ARIA, teclado, mouse y montaje diferido, sin controlar. No sale en la barra lateral ni en la página. */
export const TestTabs = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <>
      <Tabs
        aria-label="Historia clínica"
        defaultValue="Signos vitales"
        onValueChange={onChange}
        data-testid="root"
        className="mt-1"
        items={
          <>
            <TabsItem value="Signos vitales">Signos vitales</TabsItem>
            <TabsItem value="bloqueada" disabled>Órdenes</TabsItem>
            <TabsItem value="Evolución médica">Evolución médica</TabsItem>
            <TabsItem value="100 % / ñ">Diagnóstico</TabsItem>
          </>
        }
      >
        <TabsPanel value="Signos vitales"><Section name="signos" /></TabsPanel>
        <TabsPanel value="bloqueada">Órdenes</TabsPanel>
        {/* Un panel puede ir dentro de otra caja. */}
        <div><TabsPanel value="Evolución médica"><Section name="evolución" /></TabsPanel></div>
        <TabsPanel value="100 % / ñ"><p>Hipertensión arterial</p></TabsPanel>
      </Tabs>
      <button type="button">Después</button>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    onChange.mockClear();
    const tab = (name: string) => canvas.getByRole("tab", { name });
    const [signos, ordenes, evolucion, diagnostico] = ["Signos vitales", "Órdenes", "Evolución médica", "Diagnóstico"].map(tab) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    const list = canvas.getByRole("tablist", { name: "Historia clínica" });
    const root = canvas.getByTestId("root");

    // Medidas: 36 px de alto, todo el ancho, sin huecos, y la línea pegada abajo.
    await expect(signos.offsetHeight).toBe(36);
    await expect(list.offsetHeight).toBe(36);
    await expect(list.offsetWidth).toBe(root.offsetWidth);
    await expect(getComputedStyle(signos).paddingLeft).toBe("16px");
    await expect(ordenes.getBoundingClientRect().left).toBeCloseTo(signos.getBoundingClientRect().right, 1);
    await expect(line(signos).borderBottomWidth).toBe("2px");
    await expect(line(evolucion).borderBottomWidth).toBe("1px");
    await expect(getComputedStyle(list, "::before").borderBottomWidth).toBe("1px");
    await expect(root).toHaveClass("mt-1");

    // ARIA: cada pestaña apunta a su panel y al revés, también con espacios, tildes y signos en el value.
    for (const item of [signos, ordenes, evolucion, diagnostico]) {
      await expect(item).toHaveAttribute("type", "button");
      const id = item.getAttribute("aria-controls")!;
      await expect(id).not.toMatch(/\s/);
      const panel = document.getElementById(id)!;
      await expect(panel).toHaveAttribute("role", "tabpanel");
      await expect(panel).toHaveAttribute("aria-labelledby", item.id);
    }
    await expect(new Set([...root.querySelectorAll("[id]")].map((e) => e.id)).size).toBe(root.querySelectorAll("[id]").length);
    await expect(signos).toHaveAttribute("aria-selected", "true");
    await expect(evolucion).toHaveAttribute("aria-selected", "false");
    await expect(canvas.getByRole("tabpanel", { name: "Signos vitales" })).toBeVisible();
    await expect(canvas.getAllByRole("tabpanel")).toHaveLength(1);

    // Solo se monta el panel abierto.
    await expect(onMount).not.toHaveBeenCalledWith("evolución");

    // Las flechas mueven el foco sin elegir, saltan la deshabilitada y dan la vuelta.
    await userEvent.tab();
    await expect(signos).toHaveFocus();
    await expect(getComputedStyle(signos).outlineStyle).toBe("solid");
    await expect(getComputedStyle(signos).outlineWidth).toBe("2px");
    await userEvent.keyboard("{ArrowRight}");
    await expect(evolucion).toHaveFocus();
    await expect(evolucion).toHaveAttribute("tabindex", "0");
    await expect(signos).toHaveAttribute("tabindex", "-1");
    await expect(signos).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(signos).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(diagnostico).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(signos).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(diagnostico).toHaveFocus();
    // Con Alt, las flechas son del navegador.
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    await expect(diagnostico).toHaveFocus();
    await expect(onChange).not.toHaveBeenCalled();

    // Tab pasa al panel; al salir, la que recibe el foco vuelve a ser la elegida.
    await userEvent.tab();
    await expect(canvas.getByRole("tabpanel")).toHaveFocus();
    await expect(signos).toHaveAttribute("tabindex", "0");
    await expect(diagnostico).toHaveAttribute("tabindex", "-1");
    await userEvent.tab({ shift: true });
    await expect(signos).toHaveFocus();

    // Enter y Espacio eligen. Lo escrito sigue ahí al volver y nada se monta dos veces.
    await userEvent.type(canvas.getByLabelText("Nota de signos"), "TA 130/85");
    await userEvent.click(signos);
    await expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(onChange).toHaveBeenLastCalledWith("Evolución médica");
    await expect(evolucion).toHaveAttribute("aria-selected", "true");
    await expect(evolucion.offsetHeight).toBe(36);
    await expect(canvas.getByLabelText("Nota de evolución")).toBeVisible();
    await expect(canvas.getByLabelText("Nota de signos")).not.toBeVisible();
    const mounted = onMount.mock.calls.length;
    await userEvent.keyboard("{ArrowRight} ");
    await expect(onChange).toHaveBeenLastCalledWith("100 % / ñ");
    await expect(canvas.getByRole("tabpanel", { name: "Diagnóstico" })).toHaveTextContent("Hipertensión arterial");

    // Un clic elige; en la deshabilitada no hace nada.
    await userEvent.click(signos);
    await expect(canvas.getByLabelText("Nota de signos")).toHaveValue("TA 130/85");
    await expect(onMount.mock.calls.length).toBe(mounted);
    await expect(ordenes).toBeDisabled();
    ordenes.click();
    await expect(onChange).toHaveBeenCalledTimes(3);
    await expect(getComputedStyle(ordenes).cursor).toBe("not-allowed");
  },
});

/** Con la elegida en la app: solo cambia si cambia `value`. */
function ControlledTabs() {
  const [value, setValue] = useState("general");
  return (
    <>
      <Tabs
        aria-label="Datos del usuario"
        value={value}
        onValueChange={(next) => {
          onChange(next);
          if (next !== "permisos") setValue(next);
        }}
        items={
          <>
            <TabsItem value="general">General</TabsItem>
            <TabsItem value="permisos">Permisos</TabsItem>
            <TabsItem value="historial">Historial</TabsItem>
          </>
        }
      >
        <TabsPanel value="general">Panel general</TabsPanel>
        <TabsPanel value="permisos">Panel permisos</TabsPanel>
        <TabsPanel value="historial">Panel historial</TabsPanel>
      </Tabs>
      <Button onClick={() => setValue("general")}>Volver a general</Button>
    </>
  );
}

/** Controlado por la app. No sale en la barra lateral ni en la página. */
export const TestControlled = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => <ControlledTabs />,
  play: async ({ canvas, userEvent }) => {
    onChange.mockClear();
    const tab = (name: string) => canvas.getByRole("tab", { name });
    await userEvent.click(tab("Permisos"));
    await expect(onChange).toHaveBeenLastCalledWith("permisos");
    await expect(tab("General")).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Panel general");
    await userEvent.click(tab("Historial"));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Panel historial");
    await userEvent.click(canvas.getByRole("button", { name: "Volver a general" }));
    await expect(tab("General")).toHaveAttribute("aria-selected", "true");
    await expect(tab("General")).toHaveAttribute("tabindex", "0");
    await expect(onChange).toHaveBeenCalledTimes(2);
  },
});

const onSubmit = fn();

/** Dentro de un formulario: elegir no lo envía. No sale en la barra lateral ni en la página. */
export const TestInForm = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <form
      aria-label="Paciente"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit([...new FormData(event.currentTarget)]);
      }}
    >
      <Tabs
        aria-label="Datos del paciente"
        defaultValue="contacto"
        items={
          <>
            <TabsItem value="contacto">Contacto</TabsItem>
            <TabsItem value="acudiente">Acudiente</TabsItem>
            <TabsItem value="seguro">Seguro</TabsItem>
          </>
        }
      >
        <TabsPanel value="contacto"><InputField label="Ciudad" name="ciudad" defaultValue="Cali" /></TabsPanel>
        <TabsPanel value="acudiente"><InputField label="Nombre" name="acudiente" /></TabsPanel>
        <TabsPanel value="seguro"><InputField label="Póliza" name="poliza" /></TabsPanel>
      </Tabs>
      <Button htmlType="submit">Guardar</Button>
      <Button type="secondary" htmlType="reset">Restablecer</Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    onSubmit.mockClear();
    const acudiente = canvas.getByRole("tab", { name: "Acudiente" });
    canvas.getByRole("tab", { name: "Contacto" }).focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(acudiente).toHaveAttribute("aria-selected", "true");
    await expect(onSubmit).not.toHaveBeenCalled();
    // Enter en un campo sí envía: con lo abierto alguna vez, sin las pestañas y sin el panel que no se abrió.
    await userEvent.type(canvas.getByLabelText("Nombre"), "Marta Ruiz{Enter}");
    await expect(onSubmit).toHaveBeenCalledWith([["ciudad", "Cali"], ["acudiente", "Marta Ruiz"]]);
    // Restablecer vacía los campos y no cambia de pestaña.
    await userEvent.click(canvas.getByRole("button", { name: "Restablecer" }));
    await expect(canvas.getByLabelText("Nombre")).toHaveValue("");
    await expect(acudiente).toHaveAttribute("aria-selected", "true");
  },
});

/** Hace de enlace de un router: recibe `to` en lugar de `href`. */
function RouterLink({ to, ...rest }: { to: string; className?: string; children?: React.ReactNode }) {
  return <a href={`#router${to}`} {...rest} />;
}

/** Enlaces de verdad, con el de un router. No sale en la barra lateral ni en la página. */
export const TestLinks = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <Tabs
      type="links"
      aria-label="Datos del usuario"
      items={
        <>
          <TabsItem as={RouterLink} to="/usuarios/12" selected>General</TabsItem>
          <TabsItem as={RouterLink} to="/usuarios/12/permisos">Permisos</TabsItem>
          <TabsItem href="#historial">Historial</TabsItem>
        </>
      }
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const nav = canvas.getByRole("navigation", { name: "Datos del usuario" });
    await expect(canvas.queryByRole("tablist")).toBeNull();
    await expect(canvas.queryByRole("tab")).toBeNull();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    const [general, permisos, historial] = canvas.getAllByRole("link") as [HTMLElement, HTMLElement, HTMLElement];
    await expect(general).toHaveAttribute("aria-current", "page");
    await expect(permisos).not.toHaveAttribute("aria-current");
    await expect(permisos).toHaveAttribute("href", "#router/usuarios/12/permisos");
    await expect(historial).toHaveAttribute("href", "#historial");
    // El mismo aspecto que con paneles.
    await expect(nav.offsetHeight).toBe(36);
    await expect(general.offsetHeight).toBe(36);
    await expect(getComputedStyle(general).textDecorationLine).toBe("none");
    await expect(line(general).borderBottomWidth).toBe("2px");
    await expect(line(permisos).borderBottomWidth).toBe("1px");
    // Sin flechas: Tab va de enlace en enlace.
    await userEvent.tab();
    await expect(general).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(general).toHaveFocus();
    await userEvent.tab();
    await expect(permisos).toHaveFocus();
  },
});

/** La elegida se deshabilita desde fuera. */
function DisablingTabs() {
  const [disabled, setDisabled] = useState(false);
  return (
    <>
      <Button onClick={() => setDisabled(true)}>Quitar permiso</Button>
      <Tabs
        aria-label="Se deshabilita"
        defaultValue="b"
        items={
          <>
            <TabsItem value="a">Agenda</TabsItem>
            <TabsItem value="b" disabled={disabled}>Facturas</TabsItem>
          </>
        }
      >
        <TabsPanel value="a">Panel agenda</TabsPanel>
        <TabsPanel value="b">Panel facturas</TabsPanel>
      </Tabs>
    </>
  );
}

const LONG = "Antecedentes personales, familiares y quirúrgicos de la persona";

/** Falta de espacio, texto largo y un `value` que no existe. No sale en la barra lateral ni en la página. */
export const TestEdgeCases = meta.story({
  tags: ["!dev", "!autodocs"],
  beforeEach: () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    return () => warn.mockRestore();
  },
  render: () => (
    <div className="w-60">
      <Tabs
        aria-label="Sin elegida"
        defaultValue="no-existe"
        items={
          <>
            <TabsItem value="cero" disabled>Notas</TabsItem>
            <TabsItem value="uno">Resumen</TabsItem>
            <TabsItem value="dos">{LONG}</TabsItem>
          </>
        }
      >
        <TabsPanel value="cero">Panel notas</TabsPanel>
        <TabsPanel value="uno">Panel resumen</TabsPanel>
        <TabsPanel value="dos">Panel antecedentes</TabsPanel>
      </Tabs>
      <DisablingTabs />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const tab = (name: string) => canvas.getByRole("tab", { name });
    const list = canvas.getByRole("tablist", { name: "Sin elegida" });
    // La larga pasa a otra línea y salta dentro, sin cortarse ni salirse.
    const long = tab(LONG);
    await expect(long.offsetTop).toBe(36);
    await expect(long.offsetHeight).toBeGreaterThan(36);
    await expect(long.scrollWidth).toBeLessThanOrEqual(long.offsetWidth);
    await expect(list.scrollWidth).toBe(list.clientWidth);

    // Sin elegida: no se elige otra, se avisa y Tab entra en la primera habilitada.
    await expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"no-existe"'));
    for (const item of ["Notas", "Resumen", LONG]) await expect(tab(item)).toHaveAttribute("aria-selected", "false");
    await userEvent.tab();
    await expect(tab("Resumen")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Panel resumen")).toBeVisible();

    // La elegida se deshabilita: sigue elegida, con su línea y su panel, pero Tab entra en otra.
    await userEvent.click(canvas.getByRole("button", { name: "Quitar permiso" }));
    await expect(tab("Facturas")).toHaveAttribute("aria-selected", "true");
    await expect(line(tab("Facturas")).borderBottomWidth).toBe("2px");
    await expect(canvas.getByText("Panel facturas")).toBeVisible();
    await waitFor(() => expect(tab("Agenda")).toHaveAttribute("tabindex", "0"));
    await waitFor(() => expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"b"')));
    await userEvent.tab();
    await expect(tab("Agenda")).toHaveFocus();
  },
});
