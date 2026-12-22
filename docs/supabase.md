# Conectar Supabase y Gemini

No necesitas esto para probar las fases 1 y 2. Hazlo cuando quieras cuentas reales y los mismos datos en todos tus dispositivos.

## 1. Crear el proyecto

1. Crea una cuenta y un proyecto en [supabase.com](https://supabase.com).
2. En la carpeta de HookLab ejecuta:

```bash
npx supabase login
npx supabase link
npx supabase db push
npx supabase functions deploy
```

`db push` crea las tablas y `functions deploy` publica el backend. Repite esos dos comandos cada vez que una fase nueva cambie la carpeta `supabase`, y antes de abrir la versión nueva de la app.

## 2. Enviar el código por correo

En el panel de Supabase abre las plantillas de correo de Authentication. Cambia **Magic Link** y **Confirm signup** para que muestren el código:

```html
<p>Tu código de HookLab / Your HookLab code: {{ .Token }}</p>
```

El correo incluido en Supabase solo escribe a miembros de tu equipo y envía 2 mensajes por hora. Alcanza para probar contigo. Antes de invitar a otras personas en la fase 3 hay que [configurar un servicio SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## 3. Conectar la app

Copia `.env.example` como `.env.local` y pon la URL y la clave **publishable** del proyecto. Reinicia con `npx expo start --clear`.

Esa clave es pública por diseño. La clave **secret** nunca va en este archivo.

## 4. Límite diario

Son 10 usos por persona, y se renuevan a la medianoche de Colombia. Para cambiarlo:

```bash
npx supabase secrets set AI_DAILY_LIMIT=5
```

Limitación conocida: quien borra su cuenta y la crea de nuevo empieza con el límite en cero.

## 5. Gemini (apagado)

El código está en `supabase/functions/_shared/gemini.ts`. Se ha probado con respuestas simuladas, **no con Gemini real**. Mientras `AI_MODE` no sea `gemini`, el servidor usa respuestas de prueba.

**Requisitos**

- Quien crea la clave y quienes usan la app deben tener 18 años o más, según los [términos de Gemini](https://ai.google.dev/gemini-api/terms). La app pide confirmarlo al entrar y el servidor lo revisa.
- Conviene el plan de pago aunque exista uno gratuito. En el gratuito, Google puede usar los textos para mejorar sus productos y personas pueden leerlos.

**Costo estimado** con `gemini-3.5-flash-lite`, a [0,30 USD por millón de tokens de entrada y 2,50 USD por millón de salida](https://ai.google.dev/gemini-api/docs/pricing):

| Caso | Costo aproximado |
|---|---|
| Un uso normal | 0,002 USD |
| Una persona que gasta sus 10 usos todos los días del mes | 0,60 USD |
| Cinco personas en ese mismo caso | 3 USD |

Es un cálculo con 400 a 1.700 tokens de entrada y 600 a 800 de salida. Las funciones de la fase 2 caben en ese rango, y el límite de 10 usos se reparte entre todas. El costo real se mide al activarla. Confirma los precios antes, porque cambian.

**Activarla**, solo después de probar las fases 1 y 2 y aprobar el costo:

1. Crea la clave en [Google AI Studio](https://aistudio.google.com) y pon un límite de gasto.
2. Guarda la clave en Supabase, nunca en el código:

```bash
npx supabase secrets set GEMINI_API_KEY=tu_clave AI_MODE=gemini
```

Para apagarla: `npx supabase secrets set AI_MODE=mock`.

## Probar la base de datos sin Supabase

Con PostgreSQL 16 instalado, crea una base de datos vacía de prueba y ejecuta:

```bash
psql -d nombre_de_la_base -f tests/database.sql
```

Usa un servidor de PostgreSQL local y desechable, porque la prueba crea roles.
