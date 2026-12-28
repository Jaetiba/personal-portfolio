import { nairaPrices } from "@/content/naira-rates";

/**
 * The naira prices when the visitor is in Nigeria, or null for everyone else, who gets the dollar prices already in
 * freelance.ts. The country comes from Vercel, worked out from the visitor's connection. Anywhere but the live site,
 * adding ?region=ng to the address shows the naira version.
 */
export function localPrices(headers: Headers, previewRegion?: string | null) {
  const preview = process.env.VERCEL_ENV !== "production" && previewRegion === "ng";
  return preview || headers.get("x-vercel-ip-country") === "NG" ? nairaPrices : null;
}
