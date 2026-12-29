/** Restricciones de tipos de `AvatarGroup`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Avatar } from "../Avatar/Avatar";
import { AvatarGroup } from "./AvatarGroup";

const avatars = [{ personId: 1042, firstName: "Ana", lastName: "Ruiz" }, { personId: "a", firstName: "Marco" }] as const;

export const allowed = [<AvatarGroup aria-label="Responsables" avatars={avatars} />, <AvatarGroup aria-label="Responsables" avatars={[]} id="a" />];

export const rejected = [
  // @ts-expect-error el grupo necesita un nombre
  <AvatarGroup avatars={avatars} />,
  // @ts-expect-error recibe datos, no elementos Avatar
  <AvatarGroup aria-label="Responsables" avatars={[<Avatar personId="1042" firstName="Ana" />]} />,
  // @ts-expect-error el tamaño es siempre el mismo
  <AvatarGroup aria-label="Responsables" avatars={avatars} size="lg" />,
];
