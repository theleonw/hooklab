# HookLab

App para guardar ideas y mejorar videos cortos. Funciona en web y Android con el mismo código. También está preparada para iPhone, aunque todavía no se ha probado allí.

*HookLab is an open source app to plan and improve short videos. The code is in English and the guides are in Spanish.*

## Qué hace hoy (fases 1 y 2)

- Generador de ideas por nicho y banco de ideas con etiquetas
- Tablero de estado: idea, guion, grabado, editado y publicado
- Generador y calificador de ganchos
- Generador de títulos
- Generador y revisor de guiones
- Contador de palabras y ritmo de lectura
- Interfaz en español e inglés, cuenta solo con correo y opción de borrarla

**Las ideas, ganchos, títulos, notas, guiones y revisiones son respuestas de prueba.** No vienen de una IA y no cuestan nada.

## Probarla en tu computador

Necesitas [Node.js](https://nodejs.org) 22.18 o más nuevo y [Git](https://git-scm.com).

```bash
git clone https://github.com/theleonw/hooklab.git
cd hooklab
npm install
npm run web
```

Se abre en `http://localhost:8081`. Entra con cualquier correo: en modo de prueba no se envía nada y el código aparece en la pantalla.

## Probarla en tu Android

1. Instala **Expo Go** desde Google Play.
2. Conecta el celular y el computador a la misma red wifi.
3. Ejecuta `npm start` y escanea el código QR desde Expo Go.

Si no carga, ejecuta `npx expo start --tunnel`. Si Expo Go dice que la versión no es compatible, actualízalo: este proyecto usa Expo SDK 58.

## Cómo está organizada

| Carpeta | Qué contiene |
|---|---|
| `src/app` | Pantallas. Cada archivo es una ruta. |
| `src/components` | Piezas visuales que se repiten |
| `src/backend` | Conexión con los datos: `demo.ts` (este dispositivo) o `supabase.ts` (servidor) |
| `src/state` | Sesión, ideas y uso de la IA |
| `src/i18n` | Textos en español e inglés |
| `supabase/functions` | Backend: respuestas, límite diario y borrado de cuenta |
| `supabase/migrations` | Tablas y permisos de la base de datos |
| `tests` | Pruebas automáticas |

Antes de guardar cambios ejecuta `npm run check`. Revisa el estilo, los tipos y las pruebas.

## Guías

- [Probar y entender la fase 1](docs/fase-1.md)
- [Probar y entender la fase 2](docs/fase-2.md)
- [Conectar Supabase y Gemini](docs/supabase.md)
- [Publicar la web y crear el APK](docs/publicar.md)

## Reglas del proyecto

- No prometemos viralidad ni inventamos estadísticas.
- No copiamos guiones de otros creadores.
- Las claves secretas nunca van en la app ni en GitHub.
- La versión conectada es solo para mayores de 18 años, porque usará Gemini y [sus términos](https://ai.google.dev/gemini-api/terms) lo exigen.

## Licencia

[MIT](LICENSE). El ícono es el de la plantilla de Expo y está pendiente de cambiar.
