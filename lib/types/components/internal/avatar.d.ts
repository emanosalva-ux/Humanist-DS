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
export declare const AVATAR_CIRCLE_CLASSES = "inline-flex shrink-0 items-center justify-center rounded-full align-middle select-none forced-colors:border";
/** El color de una persona. Solo depende de su identificador, así que es el mismo en todas las pantallas. */
export declare function avatarColorClasses(personId: string | number): string;
/** La inicial de los nombres y la de los apellidos. Vacía si no hay ninguna letra. */
export declare function personInitials({ firstName, lastName }: Pick<AvatarPerson, "firstName" | "lastName">): string[];
export declare function personName({ firstName, lastName }: Pick<AvatarPerson, "firstName" | "lastName">): string;
