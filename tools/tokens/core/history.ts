import type { Project } from "./model";

export interface History {
  past: Project[];
  present: Project;
  future: Project[];
}

const LIMIT = 200;

export const startHistory = (p: Project): History => ({ past: [], present: p, future: [] });

export const push = (h: History, p: Project): History => ({
  past: [...h.past, h.present].slice(-LIMIT),
  present: p,
  future: [],
});

export function undo(h: History): History {
  const previous = h.past.at(-1);
  return previous ? { past: h.past.slice(0, -1), present: previous, future: [h.present, ...h.future] } : h;
}

export function redo(h: History): History {
  const [next, ...future] = h.future;
  return next ? { past: [...h.past, h.present], present: next, future } : h;
}
