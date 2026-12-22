import { useState, type ReactNode } from "react";
import { Button } from "./controls";
import { Popup } from "./Popup";

export interface ConfirmRequest {
  title: string;
  body: ReactNode;
  submit: string;
  destructive?: boolean;
  /** Devuelve el motivo si no se puede: la ventana sigue abierta y lo muestra. */
  onConfirm(): string | undefined | void;
}

export function ConfirmDialog({ request, onClose }: { request: ConfirmRequest; onClose(): void }) {
  const [error, setError] = useState<string>();
  return (
    <Popup label={request.title} onClose={onClose} className="w-overlay-md">
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-h3 text-default">{request.title}</h2>
        <div className="flex flex-col gap-2 text-sm">{request.body}</div>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button autoFocus onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant={request.destructive ? "destructive" : "primary"}
            onClick={() => {
              const problem = request.onConfirm();
              if (problem) setError(problem);
              else onClose();
            }}
          >
            {request.submit}
          </Button>
        </div>
      </div>
    </Popup>
  );
}
