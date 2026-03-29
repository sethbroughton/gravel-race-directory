import type { Race, RaceFilters } from "../types";

const RACES_URL =
  "https://raw.githubusercontent.com/sethbroughton/gravel-race-directory/main/data/races.json";

export async function getRaces(): Promise<Race[]> {
  const res = await fetch(RACES_URL);
  if (!res.ok) throw new Error(`Failed to fetch races: ${res.status}`);
  return res.json() as Promise<Race[]>;
}

export async function getRaceById(id: string): Promise<Race | undefined> {
  const races = await getRaces();
  return races.find((r) => r.id === id);
}

export function getCountries(races: Race[]): string[] {
  return [...new Set(races.map((r) => r.location.country))].sort();
}

export function getSeries(races: Race[]): string[] {
  return [...new Set(races.map((r) => r.series).filter((s): s is string => !!s))].sort();
}

export function getFirstMonth(race: Race): number {
  if (!race.dates.length) return 0;
  return new Date(race.dates[0].start + "T00:00:00Z").getUTCMonth() + 1;
}

export function getMaxMiles(race: Race): number {
  return Math.max(...race.distances.map((d) => d.miles));
}

export function filterRaces(races: Race[], filters: RaceFilters): Race[] {
  return races.filter((r) => {
    if (filters.country && r.location.country !== filters.country) return false;
    if (filters.month && getFirstMonth(r) !== filters.month) return false;
    if (filters.maxMiles) {
      const min = Math.min(...r.distances.map((d) => d.miles));
      if (min > filters.maxMiles) return false;
    }
    if (filters.series && r.series !== filters.series) return false;
    if (filters.query) {
      const q = filters.query.toLowerCase();
      const haystack = [
        r.name,
        r.description,
        r.location.city,
        r.location.state,
        r.location.country,
        r.series,
        ...(r.tags ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortByDate(races: Race[]): Race[] {
  return [...races].sort((a, b) => {
    const aDate = a.dates[0]?.start ?? "";
    const bDate = b.dates[0]?.start ?? "";
    return aDate.localeCompare(bDate);
  });
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00Z");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDistances(distances: { miles: number; km: number; label?: string }[]): string {
  if (distances.length === 1) {
    const d = distances[0];
    return `${d.miles}mi / ${d.km}km`;
  }
  const miles = distances.map((d) => d.miles).sort((a, b) => a - b);
  return `${miles[0]}–${miles[miles.length - 1]}mi`;
}

export const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  GB: "United Kingdom",
  FR: "France",
  DE: "Germany",
  IT: "Italy",
  ES: "Spain",
  BE: "Belgium",
  NO: "Norway",
  SE: "Sweden",
  AU: "Australia",
  NZ: "New Zealand",
  JP: "Japan",
  ZA: "South Africa",
  IE: "Ireland",
  AT: "Austria",
  CH: "Switzerland",
  CA: "Canada",
};

export function countryName(code: string): string {
  return COUNTRY_NAMES[code] ?? code;
}
