// Test scripts used while the real AI is off.
// The [brackets] mark what only the creator can fill in: real examples and real results.

import { capitalize } from './text.ts';
import type { AiResult, Language, ScriptSeconds } from './types.ts';

type Draft = { hook: string; body: [string, string, string, string]; close: string };
type Template = (topic: string) => Draft;

const SCRIPTS: Record<Language, Template[]> = {
  es: [
    (t) => ({
      hook: `¿Qué es lo más difícil de ${t}?`,
      body: [
        'Para mí fue [tu dificultad real]. Lo intentaba así: [muestra cómo lo hacías].',
        'Entonces cambié una sola cosa: [el cambio]. Mira la diferencia: [muestra el resultado, aunque sea pequeño].',
        'Lo hago en este orden. Primero, [paso uno]. Después, [paso dos]. Voy despacio para que puedas seguirlo.',
        'Todavía me cuesta [algo que no ha salido bien]. Lo cuento porque el proceso también incluye esa parte.',
      ],
      close: '¿Qué parte te cuesta más a ti? Cuéntame en los comentarios.',
    }),
    (t) => ({
      hook: `${capitalize(t)}: esto haría si empezara hoy.`,
      body: [
        'Empezaría por [el primer paso]. Es pequeño y se puede hacer con [lo que ya tienes en casa].',
        'Evitaría [un error que cometiste]. A mí me pasó cuando [cuenta el momento en una frase].',
        'Luego practicaría con un ejemplo sencillo: [tu ejemplo]. Muéstralo en pantalla mientras lo explicas.',
        'Y revisaría el avance cada semana, con una sola pregunta: ¿qué me salió mejor que la vez pasada?',
      ],
      close: 'Guarda este video y prueba el primer paso hoy.',
    }),
  ],
  en: [
    (t) => ({
      hook: `What is the hardest part of ${t}?`,
      body: [
        'For me it was [your real difficulty]. I used to do it like this: [show how you did it].',
        'Then I changed just one thing: [the change]. Look at the difference: [show the result, even a small one].',
        'I do it in this order. First, [step one]. Then, [step two]. I go slowly so you can follow along.',
        'I still struggle with [something that has not worked]. I mention it because that is part of the process too.',
      ],
      close: 'Which part is hardest for you? Tell me in the comments.',
    }),
    (t) => ({
      hook: `${capitalize(t)}: what I would do if I started today.`,
      body: [
        'I would start with [the first step]. It is small, and you can do it with [what you have at home].',
        'I would avoid [a mistake you made]. It happened to me when [tell the moment in one sentence].',
        'Then I would practice with a simple example: [your example]. Show it on screen while you explain it.',
        'And I would check my progress every week with one question: what went better than last time?',
      ],
      close: 'Save this video and try the first step today.',
    }),
  ],
};

export function writeMockScript(
  topic: string,
  language: Language,
  seconds: ScriptSeconds,
  random: () => number,
): AiResult {
  const templates = SCRIPTS[language];
  const draft = templates[Math.floor(random() * templates.length)](topic);
  return { feature: 'script', ...draft, body: draft.body.slice(0, seconds === 30 ? 2 : 4) };
}
