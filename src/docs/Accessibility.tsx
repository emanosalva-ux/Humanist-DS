import { type ReactNode, useSyncExternalStore } from "react";
import { Bone, Calendar, CircleCheck, Pencil, Printer, Trash2, Volume2 } from "lucide-react";
import { Badge, Icon } from "../components";
import type { Mode } from "../tokens/parse-theme";
import { ACCESSIBILITY_NOTES, type AccessibilityTopic } from "./accessibility-notes";
import { CONTRAST_EXAMPLE, exampleRatio } from "./contrast-examples";
import { DoDont } from "./DoDont";
import { model } from "./model";
import { Code } from "./ui";

/* Los ejemplos son dibujos: van ocultos a los lectores de pantalla, y el texto de cada lado los explica. */

/** El modo que se está viendo: el selector de la barra lo escribe en <html>. */
function useMode(): Mode {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
      return () => observer.disconnect();
    },
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
  );
}

/** Un texto con contraste suficiente y el mismo sin él, con lo que mide cada uno en el modo que se está viendo. */
export function ContrastExample() {
  const mode = useMode();
  const side = (which: "good" | "bad", text: string) => {
    const token = CONTRAST_EXAMPLE[which];
    // Hacia abajo: 4,47 no debe leerse como 4,5.
    const ratio = Math.floor(exampleRatio(token, mode, model) * 10) / 10;
    const example = (
      <p aria-hidden="true" className="text-center text-sm" style={{ color: `var(--${token})` }}>
        Próxima cita: 06/11/2026, 8:30
      </p>
    );
    return { example, text: `${ratio.toLocaleString("es")}:1. ${text}` };
  };
  return <DoDont good={side("good", "Se lee sin esfuerzo, también con reflejos o la vista cansada.")} bad={side("bad", "Cuesta leer la fecha y la hora.")} />;
}

/** Lo que dice el lector de pantalla, debajo del elemento. */
function Heard({ children, says }: { children: ReactNode; says?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 text-sm text-default">
      {children}
      <p className="flex items-center gap-2 rounded-sm border border-default bg-raised px-3 py-1 text-secondary">
        <Volume2 className="size-4" />
        {says ? `«${says}»` : "No se oye nada"}
      </p>
    </div>
  );
}

/** Al doble de su tamaño real, para que se distinga el área. */
function IconAreas({ area }: { area: string }) {
  return [Pencil, Printer, Trash2].map((Glyph, i) => (
    <span key={i} className={`flex items-center justify-center border border-dashed border-brand text-default ${area}`}>
      <Glyph className="size-8" />
    </span>
  ));
}

function Allergy({ height = "" }: { height?: string }) {
  return (
    <p className={`overflow-hidden rounded-sm border border-default px-3 py-2 text-lg text-default ${height}`}>
      Alergia a la penicilina y a los medios de contraste con yodo
    </p>
  );
}

function Outline({ levels }: { levels: [string, string, string] }) {
  const indent: Record<string, string> = { h1: "", h2: "pl-6", h3: "pl-12", h4: "pl-18" };
  return (
    <div className="space-y-2 text-sm text-default">
      {["Agenda", "Citas de hoy", "Mañana"].map((title, i) => (
        <p key={title} className={`flex items-center gap-2 ${indent[levels[i]!]}`}>
          <Code>{levels[i]}</Code>
          {title}
        </p>
      ))}
    </div>
  );
}

const trash = (
  <span className="rounded-sm border border-default p-2">
    <Trash2 className="size-5" />
  </span>
);

const xray = (
  <span className="flex h-16 w-24 items-center justify-center rounded-sm bg-gray-subtle text-gray">
    <Bone className="size-8" />
  </span>
);

const agenda = (
  <span className="flex items-center gap-2 text-base">
    <Calendar className="size-5" />
    Agenda
  </span>
);

const BAND = "linear-gradient(90deg, transparent 30%, var(--background-loading-highlight) 50%, transparent 70%)";

function Skeleton({ band = false }: { band?: boolean }) {
  return (
    <div className="space-y-3">
      {["w-full", "w-full", "w-2/3"].map((width, i) => (
        <div key={i} className={`h-4 rounded-2xs bg-loading ${width}`} style={{ backgroundImage: band ? BAND : undefined }} />
      ))}
    </div>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-3 text-sm text-default">
      {name}
      {children}
    </div>
  );
}

const TOPICS: Record<AccessibilityTopic, { good: ReactNode; bad: ReactNode }> = {
  icon: {
    good: <Row name="Influenza"><Icon icon={<CircleCheck />} size="lg" foreground="success" /></Row>,
    bad: <Row name="Influenza"><span className="flex text-disabled"><Icon icon={<CircleCheck />} size="lg" /></span></Row>,
  },
  color: {
    good: <Row name="Citología"><Badge color="red">Vencida</Badge></Row>,
    bad: <Row name="Citología"><span className="size-3 rounded-full bg-red" /></Row>,
  },
  size: {
    good: <div className="flex justify-center gap-6"><IconAreas area="size-14" /></div>,
    bad: <div className="flex justify-center"><IconAreas area="size-8" /></div>,
  },
  zoom: { good: <Allergy />, bad: <Allergy height="h-12" /> },
  headings: { good: <Outline levels={["h1", "h2", "h3"]} />, bad: <Outline levels={["h1", "h4", "h2"]} /> },
  name: { good: <Heard says="Eliminar agenda, botón">{trash}</Heard>, bad: <Heard says="Botón">{trash}</Heard> },
  alt: {
    good: <Heard says="Radiografía de tórax, vista frontal">{xray}</Heard>,
    bad: <Heard says="IMG 2043 punto jpg">{xray}</Heard>,
  },
  decorative: { good: <Heard says="Agenda, enlace">{agenda}</Heard>, bad: <Heard says="Calendario, Agenda, enlace">{agenda}</Heard> },
  motion: {
    good: <Skeleton />,
    bad: <Skeleton band />,
  },
};

/** Una regla de la página, bien y mal aplicada. */
export function AccessibilityExample({ of }: { of: AccessibilityTopic }) {
  const side = (which: "good" | "bad") => ({
    example: <div aria-hidden="true">{TOPICS[of][which]}</div>,
    text: ACCESSIBILITY_NOTES[of][which].why,
  });
  return <DoDont good={side("good")} bad={side("bad")} />;
}
