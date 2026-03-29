export interface RaceDate {
  start: string;
  end?: string;
  label?: string;
}

export interface Distance {
  miles: number;
  km: number;
  label?: string;
}

export interface Location {
  city: string;
  state?: string;
  country: string;
  lat?: number;
  lng?: number;
}

export interface Elevation {
  ft?: number;
  m?: number;
}

export interface PrizeMoney {
  total_usd?: number;
  currency?: string;
  notes?: string;
}

export type RegistrationStatus = "open" | "closed" | "waitlist" | "announced" | "unknown";
export type Surface = "gravel" | "dirt" | "pavement" | "singletrack" | "doubletrack" | "sand" | "mud";

export interface Race {
  id: string;
  name: string;
  dates: RaceDate[];
  location: Location;
  distances: Distance[];
  website: string;
  registration_url?: string;
  registration_status?: RegistrationStatus;
  series?: string;
  surface?: Surface[];
  elevation?: Elevation;
  prize_money?: PrizeMoney;
  tags?: string[];
  description?: string;
}

export interface RaceFilters {
  country?: string;
  month?: number;
  maxMiles?: number;
  series?: string;
  query?: string;
}
