// Small text helpers shared by the app and the backend.

const HAS_WORD = /[\p{L}\p{N}]/u;

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const countWords = (text: string) =>
  text.split(/\s+/).filter((word) => HAS_WORD.test(word)).length;

/** Splits after . ! ? … or a new line. A dot inside a number, like 1.5, does not split. */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…]["”»)\]]*)\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => HAS_WORD.test(sentence));
}

export type TextStats = {
  words: number;
  sentences: number;
  /** Average words per sentence, rounded. */
  average: number;
  longest: { text: string; words: number } | null;
};

export function measureText(text: string): TextStats {
  const sentences = splitSentences(text).map((sentence) => ({
    text: sentence,
    words: countWords(sentence),
  }));
  const words = countWords(text);
  return {
    words,
    sentences: sentences.length,
    average: sentences.length === 0 ? 0 : Math.round(words / sentences.length),
    longest: sentences.reduce<TextStats['longest']>(
      (best, sentence) => (best && best.words >= sentence.words ? best : sentence),
      null,
    ),
  };
}

/** Words per minute, or null when there is not enough data to calculate it. */
export function wordsPerMinute(words: number, seconds: number): number | null {
  if (words <= 0 || !Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.round((words * 60) / seconds);
}
