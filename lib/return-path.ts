// Po logowaniu wracamy wyłącznie do widoków konkursu.
export function returnPath(value: unknown) {
  if (typeof value !== "string" || value.length > 240) return "/";
  if (
    /^\/(?:ranking|galeria-slaw|wyzwania(?:\/[a-zA-Z0-9_-]+)?|(?:projekt|autor|apka)\/[a-zA-Z0-9_-]+|konto(?:\/[0-4])?|dodaj-projekt(?:\/[a-zA-Z0-9_-]+|\?wyzwanie=[a-zA-Z0-9_-]+)?)?$/.test(
      value,
    )
  )
    return value;
  return "/";
}
