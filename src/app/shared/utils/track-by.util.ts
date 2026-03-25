export function trackById<T extends { id: number | string }>(
  _index: number,
  item: T
): number | string {
  return item.id;
}

