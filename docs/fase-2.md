# Fase 2: probar y entender

## Actualizar tu copia

```bash
git fetch
git switch claude/project-thread-quk90v
npm install
npm run web
```

Cuando el pull request esté unido a `main`, basta con `git switch main` y `git pull`. Tus ideas de la fase 1 se conservan y aparecen en la primera columna del tablero.

## Lista de prueba

Hazla en el computador y repítela en el Android. Anota lo que falle o te parezca confuso.

- [ ] En **Ideas > Generar** escribo mi nicho, recibo cinco ideas y guardo una.
- [ ] En **Ganchos** genero ganchos y pulso **Calificar** en uno. El texto se copia solo.
- [ ] Califico un gancho mío y entiendo por qué recibió cada nota.
- [ ] En **Guion > Crear** pido uno de 30 segundos y otro de 60, y el segundo es más largo.
- [ ] Guardo un guion y aparece en la columna **Guion** del tablero.
- [ ] En **Guion > Revisar y medir** leo en voz alta con un cronómetro, escribo los segundos y veo mi ritmo.
- [ ] En **Tablero** muevo un video hasta **Publicado** y lo devuelvo un paso.
- [ ] Cierro la app, la abro y cada video sigue en su columna.
- [ ] En el Android, el tablero se desliza hacia los lados sin trabarse.

Generar, calificar y revisar gastan usos del límite de 10 al día. Contar palabras y mover videos no gastan.

## Qué hay de nuevo aquí

**Uniones discriminadas.** En `supabase/functions/_shared/types.ts`, `AiResult` puede tener varias formas. El campo `feature` dice cuál es. Después de comprobarlo, TypeScript sabe qué campos existen. Mira cómo lo usa `src/components/hook-scorer.tsx`.

**Migraciones.** No editamos la tabla de la fase 1. Agregamos otro archivo en `supabase/migrations` que suma la columna `status`. Así, una base de datos que ya tiene ideas puede actualizarse sin perderlas.

**Datos viejos.** Las ideas guardadas en tu dispositivo no tenían estado. `readIdeas`, en `src/backend/demo.ts`, les pone uno al leerlas.

**Estado compartido.** Todas las funciones de IA gastan del mismo límite. Por eso el contador vive en un solo lugar, `src/state/usage.tsx`, y todas las pantallas leen de ahí.

**Reglas visibles.** El calificador de prueba no usa IA. Sus reglas están en `supabase/functions/_shared/mock-score.ts` y puedes leerlas. Son sencillas y a veces se equivocan. La nota evalúa el texto y no predice vistas.

## Retos

Haz cada reto en una rama nueva y ejecuta `npm run check` al terminar.

1. **Calificador:** agrega una palabra a la lista `VAGUE` y una prueba que la use.
2. **Guiones:** agrega una tercera plantilla en `mock-script.ts`, en español y en inglés. Las pruebas te dirán si quedó muy larga.
3. **Ritmo:** muestra también cuántos segundos dura cada frase en promedio. Escribe primero la función en `text.ts` y su prueba.
4. **Tablero:** agrega un filtro por etiqueta. Ya existe `collectTags`.

## Inglés técnico

Escribe una frase propia en inglés con cada palabra.

| Palabra | Significado | Ejemplo |
|---|---|---|
| *draft* | borrador | This script is only a first draft. |
| *to keep in sync* | mantener igual en dos lugares | Keep both lists in sync. |
| *to narrow down* | reducir las opciones | TypeScript narrows down the type. |
| *threshold* | valor límite | The threshold is 14 words. |
| *backward compatible* | que funciona con lo anterior | The new version is backward compatible. |
| *to default to* | usar un valor si no hay otro | The status defaults to "idea". |
| *shared state* | estado compartido | The counter is shared state. |
| *pace* | ritmo | Read at your own pace. |
| *to mount* | montar en pantalla | Hidden sections stay mounted. |
| *criterion / criteria* | criterio / criterios | Each criterion has a score. |
