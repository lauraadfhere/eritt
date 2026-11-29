// The seven key ideas of the platform. Each slug is a route segment under
// /[locale]/key-ideas/[slug] and a key under messages/<locale>.json → KeyIdeas.ideas.
export const ideaSlugs = [
  "fast-accurate-effective",
  "learning-modes",
  "age-stages",
  "algerian-examples",
  "professional-tracks",
  "ai-and-references",
  "gradual-access-pricing",
] as const;

export type IdeaSlug = (typeof ideaSlugs)[number];

export function isIdeaSlug(value: string): value is IdeaSlug {
  return (ideaSlugs as readonly string[]).includes(value);
}
