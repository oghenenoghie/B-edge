import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

const BASE =
  "inline-flex w-fit items-center justify-center gap-2 font-body text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-2 focus-visible:ring-offset-gesso disabled:cursor-not-allowed disabled:opacity-60";

const VARIANTS = {
  primary: "border border-verdigris bg-verdigris px-6 py-3 text-chalk hover:border-ink hover:bg-ink disabled:border-line disabled:text-ash disabled:hover:bg-transparent",
  ghost: "text-ash hover:text-ink",
  quiet: "border border-ink px-5 py-3 text-ink hover:bg-ink hover:text-gesso",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export function buttonClass(variant: ButtonVariant = "primary", className?: string) {
  return cn(BASE, VARIANTS[variant], className);
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentPropsWithoutRef<"button"> & { variant?: ButtonVariant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

export function LinkButton({
  variant = "primary",
  className,
  ...props
}: ComponentPropsWithoutRef<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
