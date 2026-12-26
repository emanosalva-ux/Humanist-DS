# Adopción

Qué apps usan Humanist. Está diseñado para una sola: un sistema de información hospitalario. Sirve para saber a quién avisar cuando algo cambia y cuándo se puede retirar algo sin romper a nadie.

La versión instalada es el tag de `humanist` en el `package.json` de la app. Si otra app empieza a usarlo, se anota aquí.

## Cómo saber si una app usa bien el sistema

`npx humanist-check`, dentro de la app, cuenta las clases que no son de Humanist. Si el número baja con el tiempo, la adopción mejora. Si
una misma clase se repite en varias apps, puede que al sistema le falte algo.
