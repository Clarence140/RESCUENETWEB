export const feedbackMessageLimit = 1000;

export const regions = {
  "00": "National Capital Region (NCR)",
  "15": "Cordillera Administrative Region (CAR)",
  "01": "Ilocos Region",
  "02": "Cagayan Valley",
  "03": "Central Luzon",
  "40": "CALABARZON",
  "41": "MIMAROPA",
  "05": "Bicol Region",
  "06": "Western Visayas",
  nir: "Negros Island Region (NIR)",
  "07": "Central Visayas",
  "08": "Eastern Visayas",
  "09": "Zamboanga Peninsula",
  "10": "Northern Mindanao",
  "11": "Davao Region",
  "12": "SOCCSKSARGEN",
  "13": "Caraga",
  "14": "Bangsamoro (BARMM)",
  outside: "Outside the Philippines",
  unknown: "Region unavailable",
} as const;

export const feedbackTopics = {
  suggestion: ["Suggestion", "Suhestiyon"],
  issue: ["App or website issue", "Problema sa app o website"],
  hotline: ["Hotline correction or request", "Pagwawasto o request tungkol sa hotline"],
  other: ["Other", "Iba pa"],
  unknown: ["Topic not specified", "Walang napiling paksa"],
} as const;

export function readRegion(value: unknown): keyof typeof regions {
  return typeof value === "string" && Object.hasOwn(regions, value) ? value as keyof typeof regions : "unknown";
}

export function readTopic(value: unknown): keyof typeof feedbackTopics {
  return typeof value === "string" && Object.hasOwn(feedbackTopics, value) ? value as keyof typeof feedbackTopics : "unknown";
}
