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
    <div className="sb-unstyled my-6 grid gap-6 sm:grid-cols-2">
      <Side label="Do" mark="✓" tone="bg-feedback-success text-feedback-success" {...good} />
      <Side label="Don't" mark="✕" tone="bg-feedback-error text-feedback-error" {...bad} />
    </div>
  );
}

function Side({ label, mark, tone, example, text }: { label: string; mark: string; tone: string; example: ReactNode; text: string }) {
  return (
    <figure className="m-0">
      <div className="flex aspect-5/2 items-center justify-center rounded-md bg-surface p-6">
        <div className="w-full max-w-sidebar">{example}</div>
      </div>
      <figcaption className="mt-3">
        <p className="flex items-center gap-2 text-base font-bold text-heading">
          <span aria-hidden className={`flex size-5 items-center justify-center rounded-xs text-xs font-bold ${tone}`}>
            {mark}
          </span>
          {label}
        </p>
        <p className="mt-1 text-sm text-secondary">{text}</p>
      </figcaption>
    </figure>
  );
}
