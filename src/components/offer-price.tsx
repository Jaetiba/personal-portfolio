"use client";

import { useEffect, useState } from "react";

let request: Promise<Record<string, string> | null> | undefined;

/** Asked once per visit, however many prices are on the page. If it fails, the dollar prices stay. */
const loadPrices = () =>
  (request ??= fetch(`/api/prices${window.location.search}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => data?.prices ?? null)
    .catch(() => null));

/** A price in dollars that becomes naira for visitors in Nigeria. */
export function OfferPrice({ id, price }: { id: string; price: string }) {
  const [local, setLocal] = useState<string>();
  useEffect(() => {
    let live = true;
    void loadPrices().then((prices) => {
      if (live && prices?.[id]) setLocal(prices[id]);
    });
    return () => {
      live = false;
    };
  }, [id]);
  return local ?? price;
}
