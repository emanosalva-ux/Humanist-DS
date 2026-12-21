import type { ComponentProps } from "react";
import { Markdown } from "@storybook/addon-docs/blocks";
import { fromFirstSection } from "./repo-markdown";

/**
 * Muestra un archivo Markdown del repositorio (p. ej. CHANGELOG.md) dentro de
 * una página. Los enlaces externos se abren en otra pestaña: GitHub no se deja
 * mostrar dentro del iframe de Storybook.
 */
export function RepoMarkdown({ source }: { source: string }) {
  return (
    <Markdown
      options={{
        overrides: {
          a: ({ href = "", ...props }: ComponentProps<"a">) =>
            /^https?:/.test(href) ? <a href={href} target="_blank" rel="noopener noreferrer" {...props} /> : <a href={href} {...props} />,
        },
      }}
    >
      {fromFirstSection(source)}
    </Markdown>
  );
}
