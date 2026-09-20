/**
 * Deterministic packing-list generator.
 *
 * This is the fallback whenever no AI key is configured. It is not a
 * placeholder that returns "item 1, item 2" — it encodes real packing rules
 * (quantities from trip length, clothing from climate, plug type from
 * destination) so the app is genuinely usable before the model is wired up.
 *
 * Every rule here is also a decent description of what we ask the model to do
 * in `prompt.ts`, which keeps the two paths from drifting apart.
 */

import type {
  CategoryId,
  GeneratedCategory,
  GeneratedItem,
  GeneratedList,
  LuggageType,
  TripDraft,
  WeatherSummary,
} from "../types";
import { clamp, tripLength, totalTravelers } from "../utils";

/* ------------------------- destination science ------------------------ */

/**
 * Rough plug-type lookup. This is the kind of detail that makes a packing list
 * feel written by someone who has actually travelled, rather than generated.
 */
const PLUG_TYPES: Array<{ match: string[]; type: string }> = [
  { match: ["japan", "tokyo", "kyoto", "osaka"], type: "Type A" },
  { match: ["usa", "united states", "new york", "california", "canada"], type: "Type A" },
  { match: ["uk", "england", "london", "scotland", "ireland"], type: "Type G" },
  { match: ["australia", "sydney", "melbourne", "new zealand"], type: "Type I" },
  { match: ["india", "delhi", "mumbai", "bangalore"], type: "Type D" },
  { match: ["china", "beijing", "shanghai"], type: "Type I" },
  { match: ["brazil", "rio", "sao paulo"], type: "Type N" },
  { match: ["south africa", "cape town", "johannesburg"], type: "Type M" },
  {
    match: [
      "europe", "france", "paris", "germany", "berlin", "italy", "rome",
      "spain", "barcelona", "madrid", "netherlands", "amsterdam", "greece",
      "portugal", "switzerland", "austria", "vienna", "prague", "norway",
      "sweden", "denmark", "iceland",
    ],
    type: "Type C",
  },
];

function plugType(destination: string): string {
  const needle = destination.toLowerCase();
  for (const entry of PLUG_TYPES) {
    if (entry.match.some((m) => needle.includes(m))) return entry.type;
  }
  // "Type C" is the most widely used worldwide, so it's the safest guess.
  return "Type C";
}

/* ------------------------------ builder ------------------------------- */

class ListBuilder {
  private categories = new Map<CategoryId, GeneratedItem[]>();

  add(
    category: CategoryId,
    name: string,
    quantity = 1,
    extra: { essential?: boolean; reason?: string } = {},
  ): void {
    const bucket = this.categories.get(category) ?? [];
    bucket.push({ name, quantity, ...extra });
    this.categories.set(category, bucket);
  }

  /** Add only when the condition holds — keeps the rules readable. */
  addIf(
    condition: boolean,
    category: CategoryId,
    name: string,
    quantity = 1,
    extra: { essential?: boolean; reason?: string } = {},
  ): void {
    if (condition) this.add(category, name, quantity, extra);
  }

  toCategories(): GeneratedCategory[] {
    return [...this.categories.entries()].map(([category, items]) => ({
      category,
      items,
    }));
  }

  get size(): number {
    let n = 0;
    for (const items of this.categories.values()) n += items.length;
    return n;
  }
}

/* --------------------------- main generator --------------------------- */

export function generateMockList(
  draft: TripDraft,
  weather?: WeatherSummary | null,
): GeneratedList {
  const b = new ListBuilder();

  const days = tripLength(draft.startDate, draft.endDate);
  const { adults, kids, babies } = draft.travelers;
  const travelers = totalTravelers(draft.travelers);
  const climate = weather?.climate ?? "mild";
  const rainy = weather?.rainy ?? false;
  const cold = climate === "freezing" || climate === "cold";
  const hot = climate === "hot" || climate === "tropical";
  const tropical = climate === "tropical";
  const carryOn = draft.luggage === "carry-on";
  const personalItem = draft.luggage === "personal-item";

  const style = draft.style;

  /* ---------------------------- documents ---------------------------- */
  b.add("documents", "Passport", adults, {
    essential: true,
    reason: "Nothing else in this list matters if you can't board.",
  });
  b.addIf(!personalItem, "documents", "Travel Insurance Policy", 1);
  b.add("documents", "Boarding Passes", 1);
  b.add("documents", "Bank Cards", Math.min(2, Math.max(1, adults)));
  b.add("documents", "Local Currency", 1, {
    reason: "Small notes for taxis and tips where cards aren't accepted.",
  });
  b.addIf(tropical, "documents", "Vaccination Certificate", 1);
  b.addIf(style === "hiking" || style === "backpacking", "documents", "Driving Licence", 1);

  /* ---------------------------- essentials ---------------------------- */
  b.add("essentials", "Phone", 1);
  b.add("essentials", "Wallet", 1);
  b.add("essentials", "House Keys", 1);
  b.add("essentials", "Reusable Water Bottle", travelers, {
    reason: "Airport refill stations save a fortune over a week.",
  });
  b.add("essentials", "Snacks for Travel", travelers);
  b.addIf(days >= 5, "essentials", "Neck Pillow", adults);
  b.addIf(days >= 7, "essentials", "Earplugs", 1);
  b.add("essentials", "Tissues", 1);

  /* ----------------------------- clothing ----------------------------- */
  // Quantities scale with trip length; per-person, not multiplied by group.
  const tops = clamp(Math.ceil(days * 0.7), 3, 10);
  const underwear = clamp(days + 1, 3, 14);
  const socks = clamp(days, 3, 12);

  b.add("clothing", "T-Shirts", tops);
  b.add("clothing", "Underwear", underwear);
  b.add("clothing", "Socks", socks);
  b.add("clothing", "Trousers", clamp(Math.ceil(days / 3), 1, 4));
  b.add("clothing", "Pyjamas", 1);

  // Climate
  b.addIf(climate === "freezing", "clothing", "Thermal Base Layers", clamp(Math.ceil(days / 3), 2, 4), {
    essential: true,
    reason: "Sub-zero mornings are unforgiving without a proper base layer.",
  });
  b.addIf(climate === "freezing", "clothing", "Heavy Winter Coat", 1);
  b.addIf(climate === "freezing", "clothing", "Beanie", 1);
  b.addIf(climate === "freezing", "clothing", "Insulated Gloves", 1);
  b.addIf(climate === "freezing", "clothing", "Scarf", 1);
  b.addIf(climate === "freezing", "clothing", "Insulated Boots", 1);
  b.addIf(climate === "cold", "clothing", "Warm Jacket", 1);
  b.addIf(climate === "cold", "clothing", "Sweater", clamp(Math.ceil(days / 3), 1, 3));
  b.addIf(climate === "cold", "clothing", "Light Gloves", 1);
  b.addIf(hot, "clothing", "Shorts", clamp(Math.ceil(days / 2), 2, 7));
  b.addIf(hot, "clothing", "Sun Hat", 1);
  b.addIf(hot || climate === "warm", "clothing", "Sunglasses", 1);
  b.addIf(hot, "clothing", "Sandals", 1);
  b.addIf(tropical || style === "beach", "clothing", "Swimwear", clamp(Math.ceil(days / 4), 1, 3));
  b.addIf(rainy, "clothing", "Waterproof Shell Jacket", 1, {
    essential: true,
    reason: "Rain is likely — a soaked jacket ruins an afternoon fast.",
  });
  b.addIf(rainy, "clothing", "Waterproof Shoes", 1);

  // Style
  b.addIf(style === "business", "clothing", "Blazer", 1);
  b.addIf(style === "business", "clothing", "Formal Shirts", clamp(Math.ceil(days / 2), 1, 5));
  b.addIf(style === "business", "clothing", "Dress Shoes", 1);
  b.addIf(style === "business", "clothing", "Belt", 1);
  b.addIf(style === "hiking" || style === "backpacking", "clothing", "Hiking Trousers", 2);
  b.addIf(style === "hiking" || style === "backpacking", "clothing", "Moisture-Wicking Shirts", clamp(Math.ceil(days * 0.6), 2, 6));
  b.addIf(style === "ski", "clothing", "Ski Jacket", 1);
  b.addIf(style === "ski", "clothing", "Ski Pants", 1);
  b.addIf(style === "ski", "clothing", "Thermal Leggings", 2);
  b.addIf(style === "ski", "clothing", "Ski Gloves", 1);
  b.addIf(style === "ski", "clothing", "Ski Goggles", 1);
  b.addIf(style === "city-break" || style === "vacation", "clothing", "Comfortable Walking Shoes", 1, {
    reason: "You'll clear far more ground than you expect.",
  });
  b.addIf(style === "backpacking", "clothing", "Travel Towel", 1);

  /* ---------------------------- toiletries ---------------------------- */
  const sizeNote = carryOn || personalItem ? " (≤100 ml)" : "";
  b.add("toiletries", `Toothbrush${carryOn || personalItem ? " (travel)" : ""}`, 1);
  b.add("toiletries", `Toothpaste${sizeNote}`, 1);
  b.add("toiletries", "Deodorant", 1);
  b.addIf(!personalItem, "toiletries", `Shampoo${sizeNote}`, 1);
  b.addIf(!personalItem, "toiletries", `Conditioner${sizeNote}`, 1);
  b.add("toiletries", "Body Wash", 1);
  b.add("toiletries", "Razor", 1);
  b.add("toiletries", "Moisturiser", 1);
  b.addIf(hot, "toiletries", "Sunscreen SPF 50", 1, {
    essential: true,
    reason: "UV index runs high — sunburn on day one ruins the rest.",
  });
  b.addIf(cold, "toiletries", "Lip Balm", 1);
  b.addIf(tropical, "toiletries", "Insect Repellent", 1);
  b.add("toiletries", "Hair Brush", 1);
  b.addIf(carryOn || personalItem, "toiletries", "Clear Liquids Bag (1 L)", 1, {
    essential: true,
    reason: "Carry-on security will bin loose liquids without it.",
  });

  /* ---------------------------- electronics --------------------------- */
  const plug = plugType(draft.destination);
  b.add("electronics", "Phone Charger", 1, {
    essential: true,
    reason: "Everything — boarding passes, maps, this app — lives on your phone.",
  });
  b.add("electronics", "Power Bank", 1);
  b.add("electronics", `Travel Adapter (${plug})`, 1, {
    essential: true,
    reason: `${draft.destination} uses ${plug} sockets.`,
  });
  b.add("electronics", "Charging Cables", 2);
  b.add("electronics", "Headphones", 1);
  b.addIf(style === "business", "electronics", "Laptop", 1);
  b.addIf(style === "business", "electronics", "Laptop Charger", 1);
  b.addIf(style !== "business", "electronics", "E-Reader", 1);
  b.addIf(style === "hiking" || style === "beach" || style === "vacation", "electronics", "Camera", 1);
  b.addIf(days >= 7, "electronics", "Multi-Port USB Charger", 1);

  /* ------------------------------- health ----------------------------- */
  b.add("health", "Prescription Medication", 1, {
    essential: true,
    reason: "Hard or impossible to replace once you've left home.",
  });
  b.add("health", "Painkillers", 1);
  b.add("health", "Plasters", 1);
  b.add("health", "Hand Sanitiser", 1);
  b.addIf(hot, "health", "Rehydration Sachets", 2);
  b.addIf(tropical, "health", "Antihistamines", 1);
  b.addIf(style === "hiking" || style === "beach", "health", "Motion Sickness Tablets", 1);
  b.addIf(kids > 0 || babies > 0, "health", "Children's Paracetamol", 1);

  /* -------------------------------- gear ------------------------------ */
  b.addIf(rainy, "gear", "Compact Umbrella", 1);
  b.addIf(style === "hiking", "gear", "Hiking Boots", 1);
  b.addIf(style === "hiking", "gear", "Daypack", 1);
  b.addIf(style === "hiking", "gear", "Trekking Poles", 1);
  b.addIf(style === "hiking", "gear", "Blister Plasters", 1);
  b.addIf(style === "beach", "gear", "Beach Towel", 1);
  b.addIf(style === "beach", "gear", "Dry Bag", 1);
  b.addIf(style === "beach", "gear", "Flip Flops", 1);
  b.addIf(style === "backpacking", "gear", "Padlock", 1);
  b.addIf(style === "backpacking", "gear", "Sleeping Bag Liner", 1);
  b.addIf(style === "festival", "gear", "Rain Poncho", 1);
  b.addIf(style === "festival", "gear", "Tote Bag", 1);
  b.addIf(style === "visiting-family", "gear", "Gifts for Hosts", 1);
  b.addIf(carryOn, "gear", "Packing Cubes", 1, {
    reason: "The only reliable way to fit a week into a carry-on.",
  });
  b.addIf(days >= 5, "gear", "Laundry Bag", 1);

  /* -------------------------------- kids ------------------------------ */
  if (kids > 0) {
    b.add("kids", "Kids' Spare Clothes", Math.max(2, kids), {
      reason: "Spills happen faster than you can do laundry.",
    });
    b.add("kids", "Kids' Snacks", kids * days > 20 ? 20 : kids * days);
    b.add("kids", "Entertainment (Tablet/Books)", kids);
    b.add("kids", "Kids' Water Bottle", kids);
    b.add("kids", "Comfort Toy", kids);
    b.add("kids", "Kids' Sun Hat", kids);
  }

  if (babies > 0) {
    // ~6 diapers per baby per day, the standard rule of thumb.
    b.add("kids", "Diapers", clamp(babies * days * 6, 10, 120), {
      essential: true,
      reason: "Roughly six per baby per day — and they're pricier abroad.",
    });
    b.add("kids", "Baby Wipes", clamp(Math.ceil(babies * days * 0.8), 2, 12));
    b.addIf(days >= 4, "kids", "Formula", clamp(Math.ceil(babies * days * 0.5), 2, 14));
    b.add("kids", "Baby Bottles", babies * 2);
    b.add("kids", "Pacifiers", babies * 2);
    b.add("kids", "Spare Onesies", babies * 4);
    b.addIf(!personalItem, "kids", "Baby Carrier", babies);
    b.add("kids", "Baby Blanket", babies);
  }

  return {
    title: `${draft.destination} • ${days} Day${days === 1 ? "" : "s"}`,
    summary: buildSummary({ draft, days, travelers, climate, luggage: draft.luggage }),
    categories: b.toCategories(),
    forgottenItems: buildForgottenItems({
      plug,
      cold,
      hot,
      tropical,
      rainy,
      style,
      carryOn,
      hasKids: kids > 0 || babies > 0,
    }),
    tips: buildTips({ draft, days, carryOn, personalItem }),
  };
}

/* ------------------------------ summaries ----------------------------- */

function buildSummary(args: {
  draft: TripDraft;
  days: number;
  travelers: number;
  climate: string;
  luggage: LuggageType;
}): string {
  const { draft, days, travelers, climate, luggage } = args;
  const luggageLabel =
    luggage === "carry-on"
      ? "carry-on only"
      : luggage === "personal-item"
        ? "personal item only"
        : "a checked bag";

  return `A ${days}-day ${draft.style.replace("-", " ")} list for ${draft.destination} with ${travelers} traveller${travelers === 1 ? "" : "s"}, tuned for ${climate} conditions and packed for ${luggageLabel}.`;
}

function buildForgottenItems(args: {
  plug: string;
  cold: boolean;
  hot: boolean;
  tropical: boolean;
  rainy: boolean;
  style: string;
  carryOn: boolean;
  hasKids: boolean;
}): string[] {
  const items: string[] = [
    `Travel adapter (${args.plug})`,
    "Copies of your passport",
    "Prescription medication in your carry-on",
  ];

  if (args.cold) items.push("Thermal base layers");
  if (args.hot) items.push("Sunscreen SPF 50");
  if (args.tropical) items.push("Insect repellent");
  if (args.rainy) items.push("Compact umbrella");
  if (args.style === "hiking") items.push("Blister plasters");
  if (args.style === "business") items.push("Laptop charger");
  if (args.carryOn) items.push("Clear liquids bag (1 L)");
  if (args.hasKids) items.push("Baby wipes");

  return items.slice(0, 5);
}

function buildTips(args: {
  draft: TripDraft;
  days: number;
  carryOn: boolean;
  personalItem: boolean;
}): string[] {
  const { days, carryOn, personalItem } = args;
  const tips: string[] = [];

  if (carryOn || personalItem) {
    tips.push("Roll, don't fold — rolled clothes use noticeably less space.");
  }
  if (days >= 10) {
    tips.push(`At ${days} days, plan on laundry once rather than packing for every day.`);
  }
  if (personalItem) {
    tips.push("Wear your bulkiest shoes and jacket on travel days.");
  }
  tips.push("Pack a change of clothes in your carry-on, not just checked luggage.");

  return tips.slice(0, 3);
}
