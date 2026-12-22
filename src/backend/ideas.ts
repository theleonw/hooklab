/** Steps of the board, in order. Keep in sync with the check in the phase 2 SQL migration. */
export const STATUSES = ['idea', 'script', 'recorded', 'edited', 'published'] as const;
export type IdeaStatus = (typeof STATUSES)[number];

/** The steps before and after one. They are undefined at the ends of the board. */
export function neighborStatuses(status: IdeaStatus): { previous?: IdeaStatus; next?: IdeaStatus } {
  const index = STATUSES.indexOf(status);
  return { previous: STATUSES[index - 1], next: STATUSES[index + 1] };
}

export const MAX_TAGS = 10;
export const MAX_TITLE_LENGTH = 300;
export const MAX_NOTES_LENGTH = 5000;

/** Turns "Study, #routine, study" into ["study", "routine"]. */
export function parseTags(text: string): string[] {
  const tags = text
    .split(',')
    .map((tag) => tag.trim().replace(/^#+/, '').trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)].slice(0, MAX_TAGS);
}

/** All the tags in use, without repeats and in alphabetical order. */
export function collectTags(ideas: { tags: string[] }[]): string[] {
  return [...new Set(ideas.flatMap((idea) => idea.tags))].sort((a, b) => a.localeCompare(b));
}
