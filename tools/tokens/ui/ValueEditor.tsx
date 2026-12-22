import { useMemo, useState } from "react";
import { formatColor, parseColor } from "../core/color";
import type { Mode, Project, Token, Value } from "../core/model";
import { indexTokens, resolveValue } from "../core/resolve";
import { Button, Field, focusRing } from "./controls";
import { matches } from "./filter";
import { Popup } from "./Popup";
import { Swatch } from "./Swatch";

interface Props {
  project: Project;
  token: Token;
  mode: Mode;
  anchor: HTMLElement;
  onApply(value: Value): string | undefined;
  onClose(): void;
}

const percent = (alpha: number) => String(Math.round(alpha * 100));

/** Edita un valor: un color propio o una referencia a otro token. */
export function ValueEditor({ project, token, mode, anchor, onApply, onClose }: Props) {
  const value = token.values[mode.id]!;
  const index = useMemo(() => indexTokens(project), [project]);
  const start = useMemo(() => resolveValue(project, value, mode.name, index), [project, value, mode, index]);
  const [kind, setKind] = useState(value.kind);
  // Al pasar de referencia a color se parte del color que ya se ve.
  const [hex, setHex] = useState(start.hex);
  const [initial] = useState(() => {
    const refAlpha = value.kind === "ref" ? value.alpha : 1;
    return {
      color: { alpha: start.alpha, text: percent(start.alpha) },
      ref: { alpha: refAlpha, text: percent(refAlpha) },
    };
  });
  const [opacity, setOpacity] = useState({ color: initial.color.text, ref: initial.ref.text });
  const [target, setTarget] = useState(value.kind === "ref" ? value.tokenId : undefined);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<{ at: "hex" | "ref" | "opacity"; text: string }>();

  const color = parseColor(hex);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(opacity[kind]);
    if (opacity[kind].trim() === "" || !(amount >= 0 && amount <= 100))
      return setError({ at: "opacity", text: "Escribe un número de 0 a 100" });
    // Si no se toca, se conserva una opacidad con más decimales de los que se ven.
    const alpha = opacity[kind] === initial[kind].text ? initial[kind].alpha : Math.round(amount) / 100;
    let next: Value;
    if (kind === "color") {
      if (!color) return setError({ at: "hex", text: "Escribe un color hex, como #1A73E8" });
      // Uno de 4 cifras también trae opacidad, pero hasta enviarlo podría ser uno de 6 a medias.
      const short = hex.trim().replace("#", "").length === 4;
      next = { kind, hex: color.hex, alpha: short ? color.alpha : alpha };
    } else {
      if (!target) return setError({ at: "ref", text: "Selecciona un token de la lista" });
      next = { kind, tokenId: target, alpha };
    }
    const problem = onApply(next);
    if (problem) setError({ at: kind === "color" ? "hex" : "ref", text: problem });
    else onClose();
  };

  const typeHex = (text: string) => {
    setHex(text);
    setError(undefined);
    // Un hex de 8 cifras trae su propia opacidad.
    const digits = text.trim().replace("#", "").length;
    const parsed = parseColor(text);
    if (parsed && digits === 8) {
      setHex(parsed.hex);
      setOpacity((o) => ({ ...o, color: percent(parsed.alpha) }));
    }
  };

  const options = project.collections
    .map((c) => ({ c, tokens: c.tokens.filter((t) => t.id !== token.id && matches(t, query)) }))
    .filter((g) => g.tokens.length);

  return (
    <Popup label={`Valor de ${token.path} en ${mode.name}`} anchor={anchor} onClose={onClose} className="w-overlay-xs">
      <form onSubmit={submit} className="flex flex-col gap-4 p-4">
        <fieldset className="flex gap-1">
          <legend className="sr-only">Tipo de valor</legend>
          {(["color", "ref"] as const).map((k) => (
            <label
              key={k}
              className={`flex h-8 flex-1 cursor-pointer items-center justify-center rounded-sm text-sm font-bold has-focus-visible:ring-2 has-focus-visible:ring-focus ${kind === k ? "bg-primary-selected text-caption-selected" : "text-default hover:bg-primary-hover"}`}
            >
              <input
                type="radio"
                name="kind"
                className="sr-only"
                checked={kind === k}
                onChange={() => {
                  setKind(k);
                  setError(undefined);
                }}
              />
              {k === "color" ? "Color" : "Referencia"}
            </label>
          ))}
        </fieldset>

        {kind === "color" ? (
          <div className="flex items-start gap-2">
            <Field
              label="Color"
              className="flex-1"
              value={hex}
              data-autofocus
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => typeHex(e.target.value)}
              error={error?.at === "hex" ? error.text : undefined}
            />
            <input
              type="color"
              aria-label="Selector de color"
              value={color?.hex ?? start.hex}
              onChange={(e) => {
                setHex(e.target.value);
                setError(undefined);
              }}
              className={`mt-6 h-9 w-9 cursor-pointer rounded-sm border border-default bg-primary p-1 ${focusRing}`}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Field
              label="Buscar token"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              error={error?.at === "ref" ? error.text : undefined}
            />
            <div role="radiogroup" aria-label="Tokens" className="flex scroll-list flex-col overflow-y-auto">
              {options.map(({ c, tokens }) => (
                <div key={c.id} role="group" aria-label={c.name}>
                  <p className="px-2 py-1 text-xs text-caption">{c.name}</p>
                  {tokens.map((t) => {
                    const m = c.modes.find((x) => x.name === mode.name) ?? c.modes[0]!;
                    const shown = resolveValue(project, t.values[m.id]!, mode.name, index);
                    return (
                      <label
                        key={t.id}
                        className={`flex min-h-8 cursor-pointer items-center gap-2 rounded-xs px-2 text-sm has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-inset ${target === t.id ? "bg-primary-selected text-caption-selected" : "hover:bg-primary-hover"}`}
                      >
                        <input
                          type="radio"
                          name="target"
                          className="sr-only"
                          checked={target === t.id}
                          onChange={() => {
                            setTarget(t.id);
                            setError(undefined);
                          }}
                        />
                        <Swatch color={shown} />
                        <span className="min-w-0 flex-1 truncate" title={t.path}>
                          {t.path}
                        </span>
                        <span className="text-xs text-caption">{formatColor(shown)}</span>
                      </label>
                    );
                  })}
                </div>
              ))}
              {!options.length && (
                <p className="p-2 text-sm text-secondary">
                  {query ? "Ningún token coincide con la búsqueda" : "Aún no hay otros tokens"}
                </p>
              )}
            </div>
          </div>
        )}

        <Field
          label="Opacidad (%)"
          type="number"
          min={0}
          max={100}
          step={1}
          value={opacity[kind]}
          onChange={(e) => {
            setOpacity((o) => ({ ...o, [kind]: e.target.value }));
            setError(undefined);
          }}
          error={error?.at === "opacity" ? error.text : undefined}
        />

        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">
            Aplicar
          </Button>
        </div>
      </form>
    </Popup>
  );
}
