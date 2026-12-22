import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type Ref } from "react";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-focus";

const VARIANTS = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  secondary: "border border-default text-default hover:bg-primary-hover",
  ghost: "text-default hover:bg-primary-hover",
  destructive: "bg-destructive text-destructive hover:bg-destructive-hover",
} as const;

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: keyof typeof VARIANTS;
  /** Sigue recibiendo el foco: si no, quien usa el teclado lo pierde al guardar o deshacer. */
  inactive?: boolean;
};

export function Button({ variant = "secondary", inactive, className = "", onClick, type = "button", ...props }: ButtonProps) {
  const look = inactive ? "bg-disabled text-on-disabled" : `cursor-pointer ${VARIANTS[variant]}`;
  return (
    <button
      {...props}
      type={type}
      aria-disabled={inactive || undefined}
      onClick={inactive ? (e) => e.preventDefault() : onClick}
      className={`inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-sm px-3 text-sm font-bold whitespace-nowrap ${FOCUS} ${look} ${className}`}
    />
  );
}

/** Botón de solo símbolo. `label` es su nombre accesible y su ayuda al pasar el ratón. */
export function IconButton({ label, ...props }: ButtonProps & { label: string }) {
  return <Button variant="ghost" {...props} aria-label={label} title={label} className={`w-8 px-0 ${props.className ?? ""}`} />;
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; ref?: Ref<HTMLInputElement>; "data-autofocus"?: boolean };

export function Field({ label, error, className = "", ...props }: FieldProps) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-bold text-default">
        {label}
      </label>
      <input
        autoComplete="off"
        spellCheck={false}
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-9 w-full rounded-sm border bg-primary px-2 text-sm text-default placeholder:text-placeholder ${FOCUS} ${error ? "border-error" : "border-default"}`}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export const focusRing = FOCUS;

/** Enfoca un elemento cuando la página ya refleja el cambio y las ventanas se han cerrado. */
export const focusLater = (find: () => HTMLElement | null) => requestAnimationFrame(() => find()?.focus());

/** Tras eliminar algo, su botón ya no existe: el foco va al contenido. */
export const focusContent = () => focusLater(() => document.getElementById("contenido"));
