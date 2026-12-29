/** Una persona, como la guardan las apps: nombres y apellidos en campos separados. */
export interface AvatarPerson {
    /** Identificador de la persona en el sistema. De él sale el color. */
    personId: string | number;
    /** Los nombres. */
    firstName: string;
    /** Los apellidos. */
    lastName?: string;
}
/** El círculo de `Avatar` y del «+N» de `AvatarGroup`, sin tamaño ni color. */
export declare const AVATAR_CIRCLE_CLASSES = "inline-flex shrink-0 items-center justify-center rounded-full align-middle select-none forced-colors:border";
export type AvatarSize = "xs" | "sm" | "md" | "lg";
export declare const AVATAR_SIZE_CLASSES: Record<AvatarSize, string>;
/** El color de una persona. Solo depende de su identificador, así que es el mismo en todas las pantallas. */
export declare function avatarColorClasses(personId: string | number): string;
/** La inicial de los nombres o, si no hay, la de los apellidos. Sin ninguna letra, `undefined`. */
export declare function personInitial({ firstName, lastName }: Pick<AvatarPerson, "firstName" | "lastName">): string | undefined;
export declare function personName({ firstName, lastName }: Pick<AvatarPerson, "firstName" | "lastName">): string;
