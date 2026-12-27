import type { ReactNode } from "react";

/** Pareja de ejemplos: lo que se hace y lo que no, cada uno con su explicación. */
export function DoDont({
  good,
  bad,
}: {
  good: { example: ReactNode; text: string };
  bad: { example: ReactNode; text: string };
}) {
  return (
    <div className="sb-unstyled docs-do-dont my-6 grid gap-6 md:grid-cols-2">
      <Side label="Do" mark="✓" tone="bg-success-subtle text-success" {...good} />
      <Side label="Don't" mark="✕" tone="bg-error-subtle text-error" {...bad} />
    </div>
  );
}

function Side({ label, mark, tone, example, text }: { label: string; mark: string; tone: string; example: ReactNode; text: string }) {
  return (
    <figure className="m-0">
      <div className="flex aspect-5/2 items-center justify-center rounded-md bg-surface p-6">
        <div className="w-full max-w-72">{example}</div>
      </div>
      <figcaption className="mt-3">
        <p className="flex items-center gap-2 text-base font-bold text-default">
          <span aria-hidden className={`flex size-5 items-center justify-center rounded-2xs text-xs font-bold ${tone}`}>
            {mark}
          </span>
          {label}
        </p>
        <p className="mt-1 text-sm text-secondary">{text}</p>
      </figcaption>
    </figure>
  );
}
