// Matching rules for finding dishes and ingredients.

function normalise(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function withoutAccents(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "");
}

/** The name contains the typed text, e.g. "toma" -> "Fresh tomatoes". */
export function matchesQuery(name: string, query: string): boolean {
  const q = withoutAccents(normalise(query));
  return q.length > 0 && withoutAccents(normalise(name)).includes(q);
}

/** Same name, ignoring letter case and extra spaces. */
export function isExactMatch(name: string, query: string): boolean {
  return normalise(name) === normalise(query);
}

/**
 * Looser match for suggestions: the name contains the typed text, or a typed word and a
 * word of the name start the same way (at least 3 letters).
 * "chicken breast" -> "Chicken"; "tomato" -> "Fresh tomatoes".
 */
export function suggestionMatch(name: string, query: string): boolean {
  if (matchesQuery(name, query)) return true;
  const typedWords = normalise(query).split(" ").filter((w) => w.length >= 3);
  const nameWords = normalise(name).split(" ");
  return typedWords.some((t) => nameWords.some((n) => n.startsWith(t) || (n.length >= 3 && t.startsWith(n))));
}
