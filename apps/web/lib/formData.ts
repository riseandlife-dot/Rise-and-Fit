/**
 * `Object.fromEntries(formData)` turns every untouched optional field into
 * `""`, not `undefined`. Left as-is, that breaks Zod validation two ways:
 * `z.string().date().optional()` rejects `""` outright ("Invalid date"),
 * and `z.coerce.number().optional()` silently coerces `""` to `0` via
 * `Number("")`. Strip empty strings before validating so blank fields are
 * correctly treated as absent.
 */
export function emptyStringsToUndefined<T extends Record<string, unknown>>(obj: T): T {
  const result = { ...obj };
  for (const key in result) {
    if (result[key] === "") {
      result[key] = undefined as T[typeof key];
    }
  }
  return result;
}
