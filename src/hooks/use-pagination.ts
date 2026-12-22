/** Slices a list for the requested page and clamps the page number. */
export function paginate<T>(items: readonly T[], page: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  return { pageCount, current, items: items.slice((current - 1) * pageSize, current * pageSize) };
}
