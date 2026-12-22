# Publicar HookLab

La versión web va en Vercel. El APK es otra cosa: un archivo que se instala en Android. Vercel no lo compila.

## Web en Vercel

1. Entra en [vercel.com/new](https://vercel.com/new) con tu cuenta de GitHub e importa `hooklab`.
2. No cambies nada: `vercel.json` ya dice cómo compilar y qué carpeta publicar.
3. Pulsa **Deploy**.

Cada cambio en `main` se publica solo. Sin variables de entorno, la app abre en modo de prueba y guarda los datos en el navegador de cada persona.

Para conectarla a Supabase, agrega en Vercel las dos variables de `.env.example`. La clave **secret** de Supabase y la de Gemini nunca van en Vercel.

## APK para Android

Necesitas Android Studio, con el SDK de Android y Java.

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
```

El archivo queda en `android/app/build/outputs/apk/release/app-release.apk`. En Windows usa `gradlew.bat` en lugar de `./gradlew`.

Este APK lleva una firma de prueba que es pública. Sirve para probar en tu celular, no para repartirlo a mucha gente. Antes de eso hay que crear una firma propia y guardarla fuera de GitHub.

No subas el APK al repositorio: es pesado. Compártelo como archivo de una [release de GitHub](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).
