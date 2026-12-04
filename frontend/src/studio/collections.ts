/** Merge overlapping API pages by identity, preserving distinct versions with the same name. */
export function mergeRecords<T extends { id: string }>(previous: T[], incoming: T[]): T[] {
  return [...new Map([...previous, ...incoming].map(item => [item.id, item])).values()];
}
