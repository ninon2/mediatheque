/** Le paramètre redirect vient de l'URL : on n'accepte qu'un chemin interne. */
export function safeRedirect(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/catalogue";
}
