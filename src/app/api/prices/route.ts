import { localPrices } from "@/lib/region";

/** The visitor's local prices for the homepage, which is served as a static page. Null means the dollar prices stand. */
export function GET(request: Request) {
  const prices = localPrices(request.headers, new URL(request.url).searchParams.get("region"));
  return Response.json({ prices }, { headers: { "Cache-Control": "private, no-store" } });
}
