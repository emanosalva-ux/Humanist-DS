/**
 * Los ejemplos de Accessibility y Skeleton loading en palabras. `shows` dice lo que se ve en el dibujo, para quien lee la página sin verlo (servidor MCP);
 * `why` es el texto que va debajo, en Storybook y en el MCP. Los dibujos están en Accessibility.tsx.
 */
interface Note {
  shows: string;
  why: string;
}

export const ACCESSIBILITY_NOTES = {
  icon: {
    good: { shows: "«Influenza» con un icono verde de vacuna aplicada.", why: "El icono se distingue del fondo y se sabe que está aplicada." },
    bad: { shows: "El mismo icono, en un gris casi igual al fondo.", why: "El icono casi no se ve, y se pierde el dato." },
  },
  color: {
    good: { shows: "«Citología» con un badge rojo que dice «Vencida».", why: "El texto dice qué pasa, también a quien no distingue el rojo." },
    bad: { shows: "«Citología» con un punto rojo.", why: "El punto solo cambia de color: no se sabe qué significa." },
  },
  size: {
    good: { shows: "Tres botones de icono con un área de 28 px y separados.", why: "Cada botón tiene su propia área: es fácil acertar, también con guantes." },
    bad: { shows: "Los mismos iconos con un área de 16 px y pegados.", why: "Las áreas son pequeñas y se tocan: es fácil pulsar Eliminar al querer editar." },
  },
  zoom: {
    good: { shows: "Un aviso de alergias con el texto ampliado, en una caja que creció con él.", why: "La caja crece con el texto y se lee la alergia completa." },
    bad: { shows: "El mismo aviso en una caja de alto fijo, que corta la segunda línea.", why: "El alto es fijo: al ampliar, parte de la alergia queda cortada." },
  },
  headings: {
    good: { shows: "h1 «Agenda», h2 «Citas de hoy» y h3 «Mañana».", why: "Cada nivel está dentro del anterior: se entiende qué contiene a qué." },
    bad: { shows: "h1 «Agenda», h4 «Citas de hoy» y h2 «Mañana».", why: "Del h1 salta al h4, y «Mañana» parece una sección aparte de las citas." },
  },
  name: {
    good: { shows: "Un botón con el icono de una papelera. Se oye «Eliminar agenda, botón».", why: "Dice qué hace el botón y sobre qué." },
    bad: { shows: "El mismo botón, sin nombre. Se oye «Botón».", why: "Se ve igual, pero quien lo escucha no sabe qué va a pasar." },
  },
  alt: {
    good: { shows: "Una radiografía. Se oye «Radiografía de tórax, vista frontal».", why: "Quien no ve la imagen sabe qué muestra." },
    bad: { shows: "La misma imagen, sin alt. Se oye «IMG 2043 punto jpg».", why: "Sin alt, algunos lectores leen el nombre del archivo." },
  },
  decorative: {
    good: { shows: "Un icono de calendario junto a la palabra «Agenda». Se oye «Agenda, enlace».", why: "El icono está oculto y el nombre se oye una sola vez." },
    bad: { shows: "El mismo enlace. Se oye «Calendario, Agenda, enlace».", why: "El icono también tiene nombre y añade ruido a lo que se escucha." },
  },
  motion: {
    good: { shows: "Un skeleton de tres líneas, sin franja de brillo.", why: "Con movimiento reducido, los bloques se quedan quietos." },
    bad: { shows: "El mismo skeleton, con la franja de brillo que lo recorre.", why: "La franja se sigue moviendo, aunque la persona pidió que no. Aquí está detenida." },
  },
} satisfies Record<string, { good: Note; bad: Note }>;

export type AccessibilityTopic = keyof typeof ACCESSIBILITY_NOTES;
