// Shallow prop compare where equal-valued arrays (e.g. positions) match.
// Lets memo() skip re-renders when callers pass fresh-but-identical tuples.
export function samePropsByValue<T extends object>(prev: T, next: T): boolean {
  const a = prev as Record<string, unknown>;
  const b = next as Record<string, unknown>;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => {
    const x = a[key];
    const y = b[key];
    if (x === y) return true;
    return (
      Array.isArray(x) &&
      Array.isArray(y) &&
      x.length === y.length &&
      x.every((v, i) => v === y[i])
    );
  });
}
