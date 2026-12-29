import { type ComponentPropsWithRef, type ReactNode, useImperativeHandle, useRef } from "react";
import { Avatar } from "../Avatar/Avatar";
import { AVATAR_CIRCLE_CLASSES, AVATAR_SIZE_CLASSES, type AvatarPerson, personInitial, personName } from "../internal/avatar";
import { useAutoTooltip } from "../internal/tooltip";

export type { AvatarPerson };

/** Con más personas, el último círculo es el «+N». */
const MAX_CIRCLES = 4;

const names = new Intl.ListFormat("es", { type: "conjunction" });

export interface AvatarGroupProps extends Omit<ComponentPropsWithRef<"span">, "children" | "color" | "aria-label"> {
  /** Las personas, todas y en orden de importancia. */
  avatars: readonly AvatarPerson[];
  /** Qué son: «Responsables». No se ve; el componente le añade los nombres. */
  "aria-label": string;
}

/** Muestra quiénes participan en algo cuando no caben sus nombres. */
export function AvatarGroup({ avatars, "aria-label": label, className, ref, ...rest }: AvatarGroupProps) {
  const people = avatars.filter((person) => personInitial(person) !== undefined);
  const visible = people.length > 0;
  const shown = people.length > MAX_CIRCLES ? people.slice(0, MAX_CIRCLES - 1) : people;
  const list = names.format(people.map(personName));

  const element = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => element.current!, [visible]);
  const { focusable, tooltip } = useAutoTooltip(element, list);
  if (!visible) return null;

  const classes = [
    "inline-flex shrink-0 -space-x-3 rounded-xl align-middle focus-visible:outline-2 focus-visible:outline-focus",
    className,
  ];
  return (
    <>
      <span
        {...rest}
        ref={element}
        role="img"
        aria-label={`${label}: ${list}`}
        tabIndex={focusable ? 0 : undefined}
        className={classes.filter(Boolean).join(" ")}
      >
        {/* Campo a campo: una persona de la app puede traer más datos, y acabarían en el HTML. */}
        {shown.map(({ personId, firstName, lastName }, index) => (
          <Ring key={index}><Avatar personId={personId} firstName={firstName} lastName={lastName} size="sm" /></Ring>
        ))}
        {people.length > shown.length && (
          <Ring><span className={`${AVATAR_CIRCLE_CLASSES} ${AVATAR_SIZE_CLASSES.sm} bg-gray text-on-gray tabular-nums`}>+{people.length - shown.length}</span></Ring>
        )}
      </span>
      {tooltip}
    </>
  );
}

/** El fondo de 36 px que separa cada círculo, de 32, del anterior. */
function Ring({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary">
      {children}
    </span>
  );
}
