"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PriceRangeFilter } from "@/components/art/PriceRangeFilter";
import { Checkbox } from "@/components/ui/checkbox";
import { parsePriceRange, priceStops, type PricePoint } from "@/lib/price-range";
import { cn } from "@/lib/utils";
import type { ArtworkStatus } from "@/types";

const STATUSES: { value: ArtworkStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
];

export function FacetRail({
  movements,
  pricePoints,
}: {
  movements: { slug: string; name: string; artworkCount: number }[];
  pricePoints: PricePoint[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeMovement = searchParams.get("movement");
  const activeStatus = searchParams.get("status");

  function toggleParam(key: "movement" | "status", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get(key) === value) params.delete(key);
    else params.set(key, value);
    push(params);
  }

  function push(params: URLSearchParams) {
    const query = params.toString();
    router.push(query ? pathname + "?" + query : pathname, { scroll: false });
  }

  // A currency is only worth a slider once it has two different prices. Stops
  // come from the whole catalogue, so they hold still as other filters change.
  const currencies = Array.from(new Set(pricePoints.map((point) => point.currency)))
    .map((code) => ({
      code,
      stops: priceStops(pricePoints.filter((point) => point.currency === code).map((point) => point.price)),
    }))
    .filter((currency) => currency.stops.length > 1)
    .sort((a, b) => a.code.localeCompare(b.code));

  const applied = parsePriceRange({
    currency: searchParams.get("currency") ?? undefined,
    min: searchParams.get("min") ?? undefined,
    max: searchParams.get("max") ?? undefined,
  });
  const [pickedCurrency, setPickedCurrency] = useState(applied?.currency);
  const currency = currencies.find(({ code }) => code === pickedCurrency) ?? currencies[0];
  const appliedHere = applied?.currency === currency?.code ? applied : undefined;

  function setPrice(range: { min?: number; max?: number }) {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ["currency", "min", "max"]) params.delete(key);
    if (range.min !== undefined) params.set("min", String(range.min));
    if (range.max !== undefined) params.set("max", String(range.max));
    if (params.has("min") || params.has("max")) params.set("currency", currency.code);
    push(params);
  }

  return (
    <div className="border-y border-ink/15">
      <Accordion type="multiple" defaultValue={["movement", "availability", "price"]} className="w-full">
        <AccordionItem value="movement" className="border-ink/10">
          <AccordionTrigger className="text-ink hover:text-ink">Movement</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-3">
              {movements.map((movement) => (
                <li key={movement.slug}>
                  <label className="flex cursor-pointer items-center gap-3">
                    <Checkbox
                      className="border-ink/25 data-[state=checked]:border-gilt data-[state=checked]:bg-gilt"
                      checked={activeMovement === movement.slug}
                      onCheckedChange={() => toggleParam("movement", movement.slug)}
                    />
                    <span className="flex-1 font-body text-sm text-ink/70">{movement.name}</span>
                    <span className="font-body text-xs tabular-nums text-ink/40">{movement.artworkCount}</span>
                  </label>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="availability" className="border-ink/10">
          <AccordionTrigger className="text-ink hover:text-ink">Availability</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-3">
              {STATUSES.map((status) => (
                <li key={status.value}>
                  <label className="flex cursor-pointer items-center gap-3">
                    <Checkbox
                      className="border-ink/25 data-[state=checked]:border-gilt data-[state=checked]:bg-gilt"
                      checked={activeStatus === status.value}
                      onCheckedChange={() => toggleParam("status", status.value)}
                    />
                    <span className="font-body text-sm text-ink/70">{status.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
        {currency && (
          <AccordionItem value="price" className="border-ink/10">
            <AccordionTrigger className="text-ink hover:text-ink">Price</AccordionTrigger>
            <AccordionContent className="px-3">
              {currencies.length > 1 && (
                <div role="group" aria-label="Currency" className="mb-4 flex flex-wrap gap-x-5">
                  {currencies.map(({ code }) => (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={code === currency.code}
                      onClick={() => setPickedCurrency(code)}
                      className={cn(
                        "min-h-11 border-b font-body text-xs tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt",
                        code === currency.code ? "border-gilt text-ink" : "border-transparent text-ink/60 hover:text-ink",
                      )}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
              <PriceRangeFilter
                key={currency.code}
                currency={currency.code}
                stops={currency.stops}
                prices={pricePoints
                  .filter(
                    (point) =>
                      point.currency === currency.code &&
                      (!activeMovement || point.movement === activeMovement) &&
                      (!activeStatus || point.status === activeStatus),
                  )
                  .map((point) => point.price)}
                min={appliedHere?.min}
                max={appliedHere?.max}
                onChange={setPrice}
              />
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  );
}
