"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

/** shadcn/ui Slider, set for the light wall: square thumbs, hairline track, no shadow. */
const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
    /** One per thumb: its name, and its value in words. */
    thumbs: { label: string; valueText: string }[];
  }
>(({ className, thumbs, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn("relative flex h-11 w-full touch-none select-none items-center", className)}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-px w-full grow bg-ink/20">
      <SliderPrimitive.Range className="absolute h-full bg-ink" />
    </SliderPrimitive.Track>
    {thumbs.map((thumb) => (
      <SliderPrimitive.Thumb
        key={thumb.label}
        aria-label={thumb.label}
        aria-valuetext={thumb.valueText}
        className="relative block h-5 w-5 cursor-grab border border-ink bg-gesso transition-colors duration-200 after:absolute after:-inset-3 hover:border-gilt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-2 focus-visible:ring-offset-gesso active:cursor-grabbing active:border-gilt active:bg-gilt"
      />
    ))}
  </SliderPrimitive.Root>
));
Slider.displayName = "Slider";

export { Slider };
