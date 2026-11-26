// Les formateurs Intl sont coûteux à construire : on les crée une seule fois.
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
const relativeFormat = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

const DAY_MS = 86_400_000;

/** "2026-12-09" -> "9 décembre 2026" (UTC : pas de décalage de fuseau). */
export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

/** Nombre de jours entre aujourd'hui (jour LOCAL) et la date ISO. Négatif si passée. */
export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((Date.parse(isoDate) - todayUtc) / DAY_MS);
}

/** "demain", "dans 14 jours", "il y a 3 jours" */
export function formatDueIn(isoDate: string, today: Date = new Date()): string {
  return relativeFormat.format(daysUntil(isoDate, today), "day");
}

/** Renvoie une NOUVELLE date, l'originale n'est pas modifiée. */
export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** Date -> "2026-12-16" à partir des composantes LOCALES (pas toISOString, qui est en UTC). */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
