// Test scores for hooks, used while the real AI is off.
// Each criterion follows a simple rule that can be read here. It does not predict views.

import { countWords } from './text.ts';
import type { AiResult, HookCriterion, HookScore, Language } from './types.ts';

const EASY_WORDS = 14;
const MAX_WORDS = 22;

// \b does not understand letters like é, so these check for letters on each side.
const wordPattern = (words: string) => new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, 'iu');

export const GREETING = /^[¡\s]*(hola|buenas|bienvenid|hi\b|hey\b|hello|welcome|what'?s up)/i;
export const BIG_PROMISE =
  /garantiza|\bviral|100\s?%|sin esfuerzo|nunca falla|guarantee|effortless|never fails/i;
const VAGUE = wordPattern('algo|cosas?|esto|something|things?|stuff|this');
const OPEN_QUESTION = wordPattern(
  'pero|hasta que|por qué|cómo|qué|antes de|errores|error|but|until|why|how|what|before|mistakes?',
);
const ABSOLUTE = wordPattern(
  'nadie|nunca|siempre|todos|el mejor|la mejor|secretos?|nobody|never|always|everyone|the best|secrets?',
);

type Rule = {
  score: (hook: string) => HookScore;
  /** Explanations for the scores 1, 2 and 3, in that order. */
  why: Record<Language, [string, string, string]>;
  tip: Record<Language, string>;
};

const RULES: Record<HookCriterion, Rule> = {
  clarity: {
    score: (hook) => {
      const words = countWords(hook);
      if (GREETING.test(hook) || words > MAX_WORDS) return 1;
      return words > EASY_WORDS ? 2 : 3;
    },
    why: {
      es: [
        'Empieza con un saludo o es muy larga, y la idea tarda en llegar.',
        'Se entiende, pero le sobran algunas palabras.',
        'Es corta y va directo a la idea.',
      ],
      en: [
        'It starts with a greeting or is very long, so the idea arrives late.',
        'It is clear, but it could lose a few words.',
        'It is short and goes straight to the idea.',
      ],
    },
    tip: {
      es: 'Quita el saludo y deja una sola idea en la primera frase.',
      en: 'Remove the greeting and keep one idea in the first sentence.',
    },
  },
  specificity: {
    score: (hook) => {
      if (/\d/.test(hook)) return 3;
      return VAGUE.test(hook) ? 1 : 2;
    },
    why: {
      es: [
        'Usa palabras como «algo» o «esto», que no dicen de qué trata.',
        'El tema se reconoce, pero falta un detalle concreto.',
        'Tiene un número que ayuda a imaginar la idea. Comprueba que sea cierto.',
      ],
      en: [
        'It uses words like “something” or “this”, which do not say what it is about.',
        'The topic is there, but a specific detail is missing.',
        'It has a number that helps people picture the idea. Check that it is true.',
      ],
    },
    tip: {
      es: 'Cambia una palabra general por un detalle real: un número, un lugar o un objeto.',
      en: 'Replace a general word with a real detail: a number, a place or an object.',
    },
  },
  curiosity: {
    score: (hook) => {
      if (hook.includes('?') || OPEN_QUESTION.test(hook)) return 3;
      return GREETING.test(hook) ? 1 : 2;
    },
    why: {
      es: [
        'Un saludo no deja ninguna pregunta abierta.',
        'Informa, pero no deja una duda que invite a seguir.',
        'Deja una pregunta o un contraste por resolver.',
      ],
      en: [
        'A greeting does not leave any open question.',
        'It informs, but it does not leave a doubt that invites people to stay.',
        'It leaves a question or a contrast to resolve.',
      ],
    },
    tip: {
      es: 'Deja una pregunta abierta y respóndela dentro del video.',
      en: 'Leave one open question and answer it in the video.',
    },
  },
  honesty: {
    score: (hook) => {
      if (BIG_PROMISE.test(hook)) return 1;
      return ABSOLUTE.test(hook) ? 2 : 3;
    },
    why: {
      es: [
        'Promete un resultado que nadie puede asegurar.',
        'Usa una palabra absoluta, como «nunca» o «secreto», que es difícil de demostrar.',
        'No encontré promesas exageradas.',
      ],
      en: [
        'It promises a result that nobody can be sure of.',
        'It uses an absolute word, like “never” or “secret”, that is hard to prove.',
        'I found no exaggerated promises.',
      ],
    },
    tip: {
      es: 'Promete solo lo que el video puede mostrar.',
      en: 'Promise only what the video can show.',
    },
  },
};

const NO_WEAK_POINT: Record<Language, string> = {
  es: 'Léela en voz alta y comprueba que el video cumple lo que dice.',
  en: 'Read it aloud and check that the video delivers what it says.',
};

export function scoreHook(hook: string, language: Language): AiResult {
  const criteria = (Object.keys(RULES) as HookCriterion[]).map((name) => {
    const score = RULES[name].score(hook);
    return { name, score, why: RULES[name].why[language][score - 1] };
  });
  const weakest = criteria.reduce((a, b) => (b.score < a.score ? b : a));
  const tip = weakest.score === 3 ? NO_WEAK_POINT[language] : RULES[weakest.name].tip[language];
  return { feature: 'score', criteria, tip };
}
