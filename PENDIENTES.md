# Pendientes · Humanist DS

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

> Fuente de verdad de los tokens: `src/styles/theme.css`.

---

## 1. Distribución

- [ ] **Distribución de los tokens:** hoy no es un paquete de npm (`private: true`);
      Installation lo dice. Decidir cómo se consume en una app.

## 2. Componentes

- [ ] **Chart:** implementar los patrones de las series `chart-primary-1…6`.
- [ ] **Skeleton:** construir `Skeleton`, `SkeletonText`, `SkeletonGroup` y
      `useSkeleton` según Guides/Skeleton loading (especificación y tests).
- [ ] **Sección Components en Storybook:** crearla con el primer componente
      (Overview, Usage, Props y Accessibility por componente).
- [ ] **Estado `loading` en los componentes de datos** (Card, List, Table, Chart),
      cuando se construyan: compuesto con las piezas del Skeleton sobre el
      layout del propio componente. Sin `CardSkeleton` ni similares.
