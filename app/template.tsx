import { PageTransition } from "@/components/motion/PageTransition";

/** Remounts on every navigation, unlike a layout, which is what lets the page fade in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
