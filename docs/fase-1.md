# Fase 1: probar y entender

## Lista de prueba

Hazla en el computador y repítela en el Android. Anota lo que falle o te parezca confuso.

- [ ] Cambio el idioma en la primera pantalla y todo cambia.
- [ ] Entro con un correo y el código que aparece en pantalla.
- [ ] Creo una idea con dos etiquetas, la edito y la filtro por etiqueta.
- [ ] Cierro la app, la abro y mi idea sigue ahí.
- [ ] Genero ganchos, guardo uno y aparece en Ideas.
- [ ] Genero títulos y guardo uno.
- [ ] Reviso un guion mío y entiendo cada sugerencia.
- [ ] Llego a 10 usos y veo el aviso del límite.
- [ ] En el Android, el teclado no tapa lo que escribo.
- [ ] Borro la cuenta, entro con el mismo correo y no queda nada.

En modo de prueba, los datos del computador y del celular son distintos. Se unirán al conectar Supabase.

## Qué hay de nuevo aquí

**Expo y React Native.** Escribes componentes como `<View>` y `<Text>`. En Android se vuelven piezas nativas y en web se vuelven HTML. Expo Go te deja ver los cambios sin compilar la app. Mira `src/app/sign-in.tsx`.

**Rutas por archivos.** `src/app/idea/[id].tsx` responde a `/idea/123`. Los corchetes indican una parte que cambia. `src/app/_layout.tsx` decide qué pantallas puede abrir alguien sin sesión.

**Una interfaz, dos backends.** `src/backend/types.ts` dice qué debe saber hacer un backend. `demo.ts` lo hace en tu dispositivo y `supabase.ts` en un servidor. Las pantallas no notan la diferencia, y por eso puedes probar todo sin crear cuentas.

**El límite se cuenta en el servidor.** Cualquiera puede modificar una app instalada, así que contar allí no protege nada. En `supabase/migrations` la función `consume_ai_use` suma y compara en un solo paso. Así, dos peticiones al mismo tiempo no pueden pasarse.

**Row Level Security (RLS).** Son reglas dentro de la base de datos. Aunque la app tenga un error, una persona no puede leer las ideas de otra.

## Retos

Haz cada reto en una rama nueva y ejecuta `npm run check` al terminar.

1. **Textos:** cambia el mensaje de la lista vacía en `src/i18n/strings.ts`. Borra luego la versión en inglés y mira qué te dice TypeScript.
2. **Etiquetas:** en `src/backend/ideas.ts`, haz que `parseTags` también acepte punto y coma. Agrega una prueba en `tests/ideas.test.ts`.
3. **Ganchos:** agrega un patrón nuevo en español y en inglés en `supabase/functions/_shared/mock.ts`. No prometas nada que el video no pueda cumplir.
4. **Revisor:** en el mismo archivo, agrega una regla que avise si el guion repite mucho una palabra. Escribe primero la prueba.

## Inglés técnico

Escribe una frase propia en inglés con cada palabra. Puedes usarlas en tus mensajes de commit.

| Palabra | Significado | Ejemplo |
|---|---|---|
| *to handle* | encargarse de | This function handles errors. |
| *to enforce* | hacer cumplir | The server enforces the daily limit. |
| *fallback* | plan alternativo | English is the fallback language. |
| *to retrieve* | obtener, recuperar | We retrieve the ideas from the database. |
| *edge case* | caso poco común | An empty title is an edge case. |
| *trade-off* | ventaja a cambio de una desventaja | Every design has a trade-off. |
| *to deploy* | publicar en un servidor | We deploy the function to Supabase. |
| *to roll back* | volver a la versión anterior | We rolled back the last change. |
| *constraint* | restricción | The table has a length constraint. |
| *stale* | desactualizado | The counter was stale. |
