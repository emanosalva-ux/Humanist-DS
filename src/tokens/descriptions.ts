/** `$description` de cada token de un grupo de los JSON, sin los campos del propio grupo. */
export const descriptions = (group: object): Record<string, string> =>
  Object.fromEntries(
    Object.entries(group).flatMap(([name, token]: [string, { $description?: string }]) =>
      !name.startsWith("$") && token.$description ? [[name, token.$description]] : [],
    ),
  );
