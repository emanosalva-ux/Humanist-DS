# Pendientes · Humanist DS

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

> Fuente de verdad de los tokens: `src/styles/theme.css`.

---

## 1. Tokens

- [ ] **Anchos propios de componentes:** decidir en la fase de componentes qué
      anchos propios (Card/Panel 312, Tooltip 280…) se tokenizan.

> **Criterio:** los anchos propios de un componente (Card/Panel 312,
> Tooltip 280, Contextual Menu 240, Date Picker 256) no van en `layout`. No
> caben en la lista de espaciado (máx. 96 px): se resuelven al construir el
> componente.

## 2. Distribución

- [ ] **Distribución de los tokens:** hoy no es un paquete de npm (`private: true`);
      Installation lo dice. Decidir cómo se consume en una app.

## 3. Componentes

- [ ] **Sección Components en Storybook:** crearla cuando exista el primer
      componente (Overview, Usage, Props y Accessibility por componente).
- [ ] **Activar `a11y.test: "error"`** en Storybook cuando haya componentes.
- [ ] **Chart:** implementar los patrones de las series `chart-primary-1…6`.
- [ ] **Skeleton:** implementar el gradiente `Skeleton Loading`.
