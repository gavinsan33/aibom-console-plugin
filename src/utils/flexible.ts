/**
 * `spec.data`'s numeric fields sometimes arrive as a numeric-looking string
 * instead of a JSON number (e.g. postprocess.py's CLI-arg parsing falling
 * back to the raw string on a failed int()/float() conversion) -- mirrors
 * `oc-aibomrun`'s `FlexInt`/`FlexFloat` (`internal/aibom/flexible.go`).
 *
 * Unlike the Go unmarshalers (which decode an unparseable value to zero
 * since that's a no-op unmarshal failure), callers here get `undefined` for
 * unparseable input so they can choose their own fallback -- e.g. sorting
 * treats a missing metric as 0, while display should show "--".
 */
export function toFlexNumber(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') {
      return undefined;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

/** `toFlexNumber` rendered for display: `'—'` when unparseable/missing, otherwise the number as a string (optionally fixed to `digits` decimal places). */
export function formatFlexNumber(value: unknown, digits?: number): string {
  const num = toFlexNumber(value);
  if (num === undefined) return '—';
  return digits === undefined ? String(num) : num.toFixed(digits);
}

/** `a / b / c` of flex numbers, or `undefined` when none is set (so a `Field` hides the row); unset parts show as —. */
export const formatFlexTuple = (values: unknown[]): string | undefined =>
  values.some((value) => toFlexNumber(value) !== undefined)
    ? values.map((value) => formatFlexNumber(value)).join(' / ')
    : undefined;
