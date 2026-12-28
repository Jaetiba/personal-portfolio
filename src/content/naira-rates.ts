/**
 * Prices for visitors in Nigeria, set for the local market rather than converted from the dollar prices in freelance.ts.
 * Server only: import this from server code, never from a client component, so it stays out of the site's public JavaScript.
 */
export const nairaPrices: Record<string, string> = {
  website: "From ₦550,000",
  "landing-page": "From ₦280,000",
  "product-design": "From ₦300,000",
  "website-review": "From ₦30,000",
  "interaction-polish": "From ₦150,000",
  "figma-to-live": "From ₦12,000 an hour",
};
