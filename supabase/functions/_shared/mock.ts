// Test answers used while the real AI is off. They cost nothing.
// Suggestions come from general patterns; the review uses simple, visible rules.

import type { AiRequest, AiResult, Language, ReviewNote, Suggestion } from './types.ts';

const RESULTS_PER_REQUEST = 5;

type Template = (topic: string) => Suggestion;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const HOOKS: Record<Language, Template[]> = {
  es: [
    (t) => ({
      text: `Una pregunta sobre ${t}: ¿qué parte te cuesta más?`,
      pattern: 'Pregunta directa',
      why: 'Invita a responder mentalmente. Funciona mejor si el video ayuda con esa dificultad.',
    }),
    (t) => ({
      text: `¿Estás empezando? ${capitalize(t)}: revisa esto antes de seguir.`,
      pattern: 'Público claro',
      why: 'Dice para quién es el video desde la primera frase.',
    }),
    (t) => ({
      text: `${capitalize(t)}: lo que yo pensaba y lo que aprendí al probarlo.`,
      pattern: 'Antes y después',
      why: 'El contraste crea curiosidad. Úsalo solo si de verdad lo probaste.',
    }),
    (t) => ({
      text: `Reto de hoy: ${t}. Te cuento qué salió bien y qué no.`,
      pattern: 'Reto honesto',
      why: 'Abre una historia con final pendiente. Muestra también lo que falló.',
    }),
    (t) => ({
      text: `Tres cosas sobre ${t} que me habría gustado saber antes.`,
      pattern: 'Lista corta',
      why: 'El número deja claro qué va a recibir la persona. Cumple con las tres.',
    }),
    (t) => ({
      text: `Mira este resultado. Ahora te muestro el proceso: ${t}.`,
      pattern: 'Resultado primero',
      why: 'Enseña algo visual de entrada. Necesitas un resultado real para mostrar.',
    }),
    (t) => ({
      text: `${capitalize(t)}, explicado con un solo ejemplo.`,
      pattern: 'Promesa pequeña',
      why: 'Es concreta y fácil de cumplir en un video corto.',
    }),
  ],
  en: [
    (t) => ({
      text: `Quick question about ${t}: which part is hardest for you?`,
      pattern: 'Direct question',
      why: 'It invites people to answer in their head. It works best if the video helps with that problem.',
    }),
    (t) => ({
      text: `Just starting out? ${capitalize(t)}: check this before you go on.`,
      pattern: 'Clear audience',
      why: 'It says who the video is for in the first sentence.',
    }),
    (t) => ({
      text: `${capitalize(t)}: what I expected and what I learned by trying it.`,
      pattern: 'Before and after',
      why: 'The contrast creates curiosity. Use it only if you really tried it.',
    }),
    (t) => ({
      text: `Today's challenge: ${t}. Here is what went well and what did not.`,
      pattern: 'Honest challenge',
      why: 'It opens a story with an unknown ending. Show what failed too.',
    }),
    (t) => ({
      text: `Three things about ${t} I wish I had known earlier.`,
      pattern: 'Short list',
      why: 'The number makes the promise clear. Deliver all three.',
    }),
    (t) => ({
      text: `Look at this result. Now let me show you the process: ${t}.`,
      pattern: 'Result first',
      why: 'It starts with something visual. You need a real result to show.',
    }),
    (t) => ({
      text: `${capitalize(t)}, explained with a single example.`,
      pattern: 'Small promise',
      why: 'It is specific and easy to deliver in a short video.',
    }),
  ],
};

const TITLES: Record<Language, Template[]> = {
  es: [
    (t) => ({
      text: `${capitalize(t)}: guía corta para empezar`,
      pattern: 'Guía',
      why: 'El tema va al inicio, así se entiende de una mirada.',
    }),
    (t) => ({
      text: `Probé esto: ${t}`,
      pattern: 'Experiencia propia',
      why: 'Suena personal y directo. Úsalo solo si lo probaste.',
    }),
    (t) => ({
      text: `${capitalize(t)}: 3 errores que puedes evitar`,
      pattern: 'Errores',
      why: 'Promete algo práctico. El video debe mostrar los tres.',
    }),
    (t) => ({
      text: `${capitalize(t)} paso a paso`,
      pattern: 'Proceso',
      why: 'Es corto y dice exactamente qué se va a ver.',
    }),
    (t) => ({
      text: `¿Vale la pena? ${capitalize(t)}`,
      pattern: 'Pregunta',
      why: 'Crea una duda que el video debe responder con claridad.',
    }),
    (t) => ({
      text: `Lo básico: ${t} en un minuto`,
      pattern: 'Tiempo claro',
      why: 'Avisa cuánto dura. Ajusta el tiempo a la duración real.',
    }),
  ],
  en: [
    (t) => ({
      text: `${capitalize(t)}: a short guide to get started`,
      pattern: 'Guide',
      why: 'The topic comes first, so people get it at a glance.',
    }),
    (t) => ({
      text: `I tried this: ${t}`,
      pattern: 'Own experience',
      why: 'It sounds personal and direct. Use it only if you tried it.',
    }),
    (t) => ({
      text: `${capitalize(t)}: 3 mistakes you can avoid`,
      pattern: 'Mistakes',
      why: 'It promises something practical. The video must show all three.',
    }),
    (t) => ({
      text: `${capitalize(t)}, step by step`,
      pattern: 'Process',
      why: 'It is short and says exactly what people will see.',
    }),
    (t) => ({
      text: `Is it worth it? ${capitalize(t)}`,
      pattern: 'Question',
      why: 'It raises a doubt that the video must answer clearly.',
    }),
    (t) => ({
      text: `The basics: ${t} in one minute`,
      pattern: 'Clear length',
      why: 'It says how long it takes. Match it to the real length.',
    }),
  ],
};

function pick(templates: Template[], topic: string, random: () => number): Suggestion[] {
  const start = Math.floor(random() * templates.length);
  return Array.from({ length: RESULTS_PER_REQUEST }, (_, i) =>
    templates[(start + i) % templates.length](topic),
  );
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

function splitSentences(script: string): string[] {
  return (script.match(/[^.!?…\n]+[.!?…]*/g) ?? [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => /[\p{L}\p{N}]/u.test(sentence));
}

const MAX_OPENING_WORDS = 14;
const MAX_SENTENCE_WORDS = 25;

const GREETING = /^[¡\s]*(hola|buenas|bienvenid|hi\b|hey\b|hello|welcome|what'?s up)/i;
const EXAMPLE = /\d|por ejemplo|for example|for instance|imagina|imagine/i;
const NEXT_STEP =
  /\?|coment|gu[aá]rda|s[ií]gue|prueba|intenta|comparte|comment|save|follow|share|\btry\b/i;
const BIG_PROMISE =
  /garantiza|\bviral|100\s?%|sin esfuerzo|nunca falla|guarantee|effortless|never fails/i;

export function reviewScript(script: string, language: Language): AiResult {
  const es = language === 'es';
  const sentences = splitSentences(script);
  const opening = sentences[0] ?? script;
  const closing = sentences[sentences.length - 1] ?? script;
  const longest = sentences.reduce(
    (a, b) => (countWords(b) > countWords(a) ? b : a),
    opening,
  );

  const strengths: ReviewNote[] = [];
  const improvements: ReviewNote[] = [];

  if (GREETING.test(opening)) {
    improvements.push(
      es
        ? {
            title: 'Empieza por la idea, no por el saludo',
            detail: `Tu video abre con «${opening}». Prueba a mover el saludo después de decir de qué trata.`,
          }
        : {
            title: 'Start with the idea, not the greeting',
            detail: `Your video opens with “${opening}”. Try moving the greeting after you say what it is about.`,
          },
    );
  } else if (countWords(opening) > MAX_OPENING_WORDS) {
    improvements.push(
      es
        ? {
            title: 'Acorta la primera frase',
            detail: `Tiene ${countWords(opening)} palabras. Una frase más corta se entiende más rápido. Quita lo que se pueda explicar después.`,
          }
        : {
            title: 'Shorten the first sentence',
            detail: `It has ${countWords(opening)} words. A shorter one is understood faster. Remove anything you can explain later.`,
          },
    );
  } else {
    strengths.push(
      es
        ? { title: 'La primera frase es corta', detail: 'Va al punto y se entiende rápido.' }
        : { title: 'The first sentence is short', detail: 'It gets to the point and is easy to follow.' },
    );
  }

  if (longest !== opening && countWords(longest) > MAX_SENTENCE_WORDS) {
    improvements.push(
      es
        ? {
            title: 'Divide la frase más larga',
            detail: `«${longest}» tiene ${countWords(longest)} palabras. Léela en voz alta y corta donde necesites respirar.`,
          }
        : {
            title: 'Split the longest sentence',
            detail: `“${longest}” has ${countWords(longest)} words. Read it aloud and cut where you need to breathe.`,
          },
    );
  }

  if (EXAMPLE.test(script)) {
    strengths.push(
      es
        ? { title: 'Usas algo concreto', detail: 'Hay un número o un ejemplo que ayuda a imaginar la idea. Comprueba que sea cierto.' }
        : { title: 'You use something specific', detail: 'There is a number or an example that helps people picture the idea. Check that it is true.' },
    );
  } else {
    improvements.push(
      es
        ? { title: 'Agrega un ejemplo', detail: 'No encontré ejemplos ni números. Un caso real, aunque sea pequeño, hace la idea más fácil de recordar.' }
        : { title: 'Add an example', detail: 'I found no examples or numbers. One real case, even a small one, makes the idea easier to remember.' },
    );
  }

  if (BIG_PROMISE.test(script)) {
    improvements.push(
      es
        ? { title: 'Revisa las promesas grandes', detail: 'Hay palabras que prometen un resultado seguro. Di solo lo que puedas demostrar en el video.' }
        : { title: 'Check the big promises', detail: 'Some words promise a certain result. Say only what you can show in the video.' },
    );
  }

  if (NEXT_STEP.test(closing)) {
    strengths.push(
      es
        ? { title: 'El cierre invita a hacer algo', detail: 'La persona sabe qué puede hacer al terminar.' }
        : { title: 'The ending invites action', detail: 'People know what they can do when it ends.' },
    );
  } else {
    improvements.push(
      es
        ? { title: 'Cierra con un siguiente paso', detail: 'El final no pide nada. Prueba con una pregunta o una acción sencilla relacionada con el tema.' }
        : { title: 'Close with a next step', detail: 'The ending asks for nothing. Try a question or a simple action related to the topic.' },
    );
  }

  return { feature: 'review', strengths, improvements };
}

export async function generateMock(
  { feature, language, input }: AiRequest,
  random: () => number = Math.random,
): Promise<AiResult> {
  if (feature === 'review') return reviewScript(input, language);
  const templates = feature === 'hooks' ? HOOKS[language] : TITLES[language];
  return { feature, suggestions: pick(templates, input, random) };
}
