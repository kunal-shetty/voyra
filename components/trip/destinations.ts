/**
 * Offline autocomplete source.
 *
 * A static list rather than a live geocoding call on every keystroke: it works
 * in airplane mode, costs nothing, and never shows a spinner while someone is
 * typing. The user can always type a place that isn't here — this only powers
 * suggestions.
 */
export interface Destination {
  city: string;
  country: string;
}

export const DESTINATIONS: Destination[] = [
  { city: "Tokyo", country: "Japan" },
  { city: "Kyoto", country: "Japan" },
  { city: "Osaka", country: "Japan" },
  { city: "Seoul", country: "South Korea" },
  { city: "Bangkok", country: "Thailand" },
  { city: "Phuket", country: "Thailand" },
  { city: "Singapore", country: "Singapore" },
  { city: "Bali", country: "Indonesia" },
  { city: "Hong Kong", country: "China" },
  { city: "Beijing", country: "China" },
  { city: "Shanghai", country: "China" },
  { city: "Dubai", country: "UAE" },
  { city: "Mumbai", country: "India" },
  { city: "Delhi", country: "India" },
  { city: "Goa", country: "India" },
  { city: "Colombo", country: "Sri Lanka" },
  { city: "Male", country: "Maldives" },
  { city: "London", country: "United Kingdom" },
  { city: "Edinburgh", country: "United Kingdom" },
  { city: "Dublin", country: "Ireland" },
  { city: "Paris", country: "France" },
  { city: "Nice", country: "France" },
  { city: "Amsterdam", country: "Netherlands" },
  { city: "Berlin", country: "Germany" },
  { city: "Munich", country: "Germany" },
  { city: "Zurich", country: "Switzerland" },
  { city: "Interlaken", country: "Switzerland" },
  { city: "Vienna", country: "Austria" },
  { city: "Prague", country: "Czechia" },
  { city: "Budapest", country: "Hungary" },
  { city: "Rome", country: "Italy" },
  { city: "Venice", country: "Italy" },
  { city: "Florence", country: "Italy" },
  { city: "Barcelona", country: "Spain" },
  { city: "Madrid", country: "Spain" },
  { city: "Lisbon", country: "Portugal" },
  { city: "Athens", country: "Greece" },
  { city: "Santorini", country: "Greece" },
  { city: "Copenhagen", country: "Denmark" },
  { city: "Stockholm", country: "Sweden" },
  { city: "Oslo", country: "Norway" },
  { city: "Reykjavik", country: "Iceland" },
  { city: "Helsinki", country: "Finland" },
  { city: "Moscow", country: "Russia" },
  { city: "Istanbul", country: "Türkiye" },
  { city: "Cairo", country: "Egypt" },
  { city: "Marrakesh", country: "Morocco" },
  { city: "Cape Town", country: "South Africa" },
  { city: "Nairobi", country: "Kenya" },
  { city: "Zanzibar", country: "Tanzania" },
  { city: "New York", country: "United States" },
  { city: "San Francisco", country: "United States" },
  { city: "Los Angeles", country: "United States" },
  { city: "Las Vegas", country: "United States" },
  { city: "Chicago", country: "United States" },
  { city: "Miami", country: "United States" },
  { city: "Honolulu", country: "United States" },
  { city: "Seattle", country: "United States" },
  { city: "Denver", country: "United States" },
  { city: "Vancouver", country: "Canada" },
  { city: "Toronto", country: "Canada" },
  { city: "Banff", country: "Canada" },
  { city: "Mexico City", country: "Mexico" },
  { city: "Cancun", country: "Mexico" },
  { city: "Havana", country: "Cuba" },
  { city: "Rio de Janeiro", country: "Brazil" },
  { city: "Sao Paulo", country: "Brazil" },
  { city: "Buenos Aires", country: "Argentina" },
  { city: "Cusco", country: "Peru" },
  { city: "Santiago", country: "Chile" },
  { city: "Sydney", country: "Australia" },
  { city: "Melbourne", country: "Australia" },
  { city: "Brisbane", country: "Australia" },
  { city: "Auckland", country: "New Zealand" },
  { city: "Queenstown", country: "New Zealand" },
  { city: "Fiji", country: "Fiji" },
];

/** Prefix matches first, then substring matches — feels like a real search. */
export function searchDestinations(query: string, limit = 6): Destination[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const starts: Destination[] = [];
  const contains: Destination[] = [];

  for (const d of DESTINATIONS) {
    const haystack = `${d.city} ${d.country}`.toLowerCase();
    if (d.city.toLowerCase().startsWith(q)) {
      starts.push(d);
    } else if (haystack.includes(q)) {
      contains.push(d);
    }
    if (starts.length >= limit) break;
  }

  return [...starts, ...contains].slice(0, limit);
}
