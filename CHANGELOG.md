# Changelog

Los cambios relevantes de Humanist DS, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## [0.2.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.2.0) · 22 de diciembre de 2026

Reorganiza la documentación y añade UX writing, Terminology y Recurring copy.

- **Nuevo:** `text-h3`, la fuente mono (`font-mono`) y un servidor para que los agentes de IA consulten el sistema.
- **Cambia una clase:** `rounded-xs` pasa de 4 a 6 px. Para conservar los 4 px, usa `rounded-2xs`.

## [0.1.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.1.1) · 19 de diciembre de 2026

Solo documentación: los tokens y las clases no cambian. Reemplaza a la 0.1.0, que se retira.

- **El código es la única fuente de verdad** de nombres, tokens y reglas.
- **Naming:** los componentes se nombran en PascalCase, sin espacios, barras ni prefijos. La página queda en tres partes (componentes, props y tokens) e incluye las capas de los tokens.
- **Tokens/Overview:** pasa a ser un índice práctico para usar, cambiar y crear tokens.
- **Hotkeys:** las decisiones por tomar pasan a `PENDIENTES.md`.
- **Tests:** el de primitivos funciona también en Windows.

## 0.1.0 · 19 de diciembre de 2026

Primera versión instalable.

- **Distribución:** se instala desde GitHub con el tag de la versión (`npm install github:emanosalva-ux/Humanist-DS#<tag>`) y se importa con `@import "humanist-ds"`. La fuente llega como dependencia y `--font-sans` pasa a `"Manrope Variable"`.
- **Carga:** `background-loading` y `background-loading-highlight`, el rol de los estados de carga (base y franja de brillo, más clara en ambos modos).
- **Skeleton loading:** guía con las reglas de uso, comportamiento (retardo de 300 ms, mínimo visible de 500 ms), forma, motion y accesibilidad, y la especificación para construir el componente. El componente se construirá en la fase de componentes.
- **Tests de accesibilidad de las stories** en modo `error`.
- **Sin component tokens:** lo propio de un componente se resuelve dentro de él con la escala y los semantic tokens (ver Naming).
- **Escala primitiva:** `scale` (0 a 1440 px) y `alpha` (0 a 100) como capa base de medidas y opacidad.
- **Espaciado cerrado:** 17 pasos, de 2 a 96 px, con la numeración de Tailwind.
- **Nombres de Tailwind:** `shadow-xs` a `shadow-lg`, `ease-out` y `ease-in`, `text-base`, `rounded-full`.
- **Layout en dos marcos:** página (`content-*`, `sidebar*`) y overlays (`overlay-*`, `max-h-overlay`).
- **Tipografía:** solo los tamaños que tienen estilo (`xs`, `sm`, `base`, `lg`, `h1`, `h2`); Mobile usa los mismos pesos que Desktop.
- **Contraste:** `foreground-placeholder` a neutral-600, `on-color-caption` a neutral-200; los fondos translúcidos de acento pasan a `chart-*-alpha`.
- **Iconografía:** sin token de trazo; los iconos usan el grosor por defecto de Lucide.
- **Editor de tokens:** Tokens/Editor reasigna los tokens semánticos de color a otro tono de la paleta, con contraste en vivo, y escribe `theme.css` (solo en `npm run storybook`).
- **Documentación:** la wiki se reorganiza en Getting started, Foundations, Tokens, Guides y Reference, con los términos clave en inglés.

## 18 de diciembre de 2026

- **Primera versión de los tokens** en `theme.css` (Tailwind v4) y de la documentación en Storybook, con pruebas automáticas de contraste.
- **Guías:** nomenclatura, contenido y tono, y hotkeys.
