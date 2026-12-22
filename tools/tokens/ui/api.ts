import type { TestResult, Usage } from "../server/humanist";
import { fromJson, toJson } from "../core/json";
import type { Project } from "../core/model";

export interface Listed {
  file: string;
  name: string;
  error?: string;
}

const HEADERS = { "Content-Type": "application/json", "X-Tokens": "1" };

async function request<T>(path: string, init?: RequestInit): Promise<{ status: number; data: T }> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch {
    throw new Error("No hay conexión con la herramienta. Comprueba que `npm run tokens` sigue abierto");
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok && !(res.status === 409 && path.startsWith("/projects"))) throw new Error(data.error ?? "No se pudo completar la acción");
  return { status: res.status, data };
}

export const listProjects = async (): Promise<Listed[]> => (await request<Listed[]>("/projects")).data;

export async function openProject(file: string): Promise<{ project: Project; ignored: number; revision: string }> {
  const { data } = await request<{ json: string; revision: string }>(`/projects/${file}`);
  const result = fromJson(data.json);
  if (!result.ok) throw new Error(result.error);
  return { project: result.project, ignored: result.ignored, revision: data.revision };
}

/** `revision` null crea un archivo nuevo. "conflict": el archivo cambió desde que se abrió. */
export async function saveProject(
  file: string,
  project: Project,
  revision: string | null,
): Promise<{ revision: string } | "conflict"> {
  const { status, data } = await request<{ revision: string }>(`/projects/${file}`, {
    method: "PUT",
    headers: HEADERS,
    body: JSON.stringify({ json: toJson(project), revision }),
  });
  return status === 409 ? "conflict" : { revision: data.revision };
}

/** Guarda el theme.css del proyecto en `tools/tokens/salida`. Devuelve dónde quedó. */
export async function exportProject(file: string, project: Project): Promise<string> {
  const { data } = await request<{ path: string }>(`/exports/${file}`, {
    method: "PUT",
    headers: HEADERS,
    body: JSON.stringify({ json: toJson(project) }),
  });
  return data.path;
}

/** El theme.css de Humanist, tal como está ahora en el repositorio. */
export const readHumanist = async () => (await request<{ css: string; revision: string }>("/humanist")).data;

/** Lleva los cambios a theme.css. Devuelve el proyecto enlazado con lo que se ha escrito. */
export async function applyHumanist(project: Project, revision: string): Promise<{ project: Project; usages: Usage[] }> {
  const { data } = await request<{ json: string; usages: Usage[] }>("/humanist", {
    method: "PUT",
    headers: HEADERS,
    body: JSON.stringify({ json: toJson(project), revision }),
  });
  const result = fromJson(data.json);
  if (!result.ok) throw new Error(result.error);
  return { project: result.project, usages: data.usages };
}

export const testHumanist = async () => (await request<TestResult>("/humanist", { method: "POST", headers: HEADERS })).data;
