/** Una persona, como la guardan las apps: nombres y apellidos en campos separados. */
export interface AvatarPerson {
  /** Identificador de la persona en el sistema. De él sale el color. */
  personId: string | number;
  /** Los nombres. */
  firstName: string;
  /** Los apellidos. */
  lastName?: string;
}

/** El círculo de `Avatar` y de `AvatarGroup`, sin tamaño ni color. */
export const AVATAR_CIRCLE_CLASSES =
  // El contraste alto de Windows quita los fondos: sin borde parecería una letra suelta.
  "inline-flex shrink-0 items-center justify-center rounded-full align-middle select-none forced-colors:border";

/** No cambies el orden ni la cantidad: cambiaría el color de casi todas las personas. Falta el gris, que es el del «+N». */
const COLOR_CLASSES = [
  "bg-blue text-on-blue",
  "bg-green text-on-green",
  "bg-purple text-on-purple",
  "bg-yellow text-on-yellow",
  "bg-orange text-on-orange",
  "bg-red text-on-red",
] as const;

/** Convierte el identificador en un número, siempre el mismo (FNV-1a), y lo mezcla para que los consecutivos no se parezcan. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** El color de una persona. Solo depende de su identificador, así que es el mismo en todas las pantallas. */
export function avatarColorClasses(personId: string | number): string {
  return COLOR_CLASSES[hash(String(personId)) % COLOR_CLASSES.length]!;
}

/** Las que no cuentan para las iniciales: «de la Cruz» da «C». */
const PARTICLES = new Set(["de", "del", "la", "las", "los", "y"]);

function initial(text = ""): string | undefined {
  // NFC junta la letra con su tilde si llegan por separado.
  const words = text.normalize("NFC").split(/\s+/);
  const main = words.filter((word) => !PARTICLES.has(word.toLowerCase())).join(" ");
  // Si solo hay partículas, es que la persona se llama así.
  const letter = main.match(/\p{L}/u) ?? words.join(" ").match(/\p{L}/u);
  return letter?.[0].toLocaleUpperCase("es");
}

/** La inicial de los nombres y la de los apellidos. Vacía si no hay ninguna letra. */
export function personInitials({ firstName, lastName }: Pick<AvatarPerson, "firstName" | "lastName">): string[] {
  return [initial(firstName), initial(lastName)].filter((letter) => letter !== undefined);
}

export function personName({ firstName, lastName = "" }: Pick<AvatarPerson, "firstName" | "lastName">): string {
  return `${firstName} ${lastName}`.trim().replace(/\s+/g, " ");
}
