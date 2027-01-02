import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** How long a form keeps "Sent" on the button before showing its thank-you note. */
export const SENT_PAUSE_MS = 900;

type SubmitState = "idle" | "sending" | "sent";

/**
 * A form's submit button. It cross-fades label → progress ring → drawn tick
 * and keeps the width of its longest label, so nothing around it moves.
 */
export function SubmitButton({ state, children }: { state: SubmitState; children: string }) {
  const layer = (shown: boolean) =>
    cn(
      "col-start-1 row-start-1 inline-flex items-center justify-center gap-2.5 transition-opacity duration-300",
      shown ? "opacity-100" : "opacity-0",
    );

  return (
    <Button
      type="submit"
      variant="solid"
      disabled={state !== "idle"}
      className={cn(state === "sent" && "bg-gilt text-ink", state !== "idle" && "disabled:opacity-100")}
    >
      <span className="grid">
        <span className={layer(state === "idle")} aria-hidden={state !== "idle"}>
          {children}
        </span>
        <span className={layer(state === "sending")} aria-hidden={state !== "sending"}>
          <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden>
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.3" />
            <path d="M8 1.5A6.5 6.5 0 0 1 14.5 8" stroke="currentColor" strokeLinecap="round" />
          </svg>
          Sending
        </span>
        <span className={layer(state === "sent")} aria-hidden={state !== "sent"}>
          <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden>
            <path
              d="M3 8.5l3.5 3.5L13 4.5"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={state === "sent" ? 0 : 1}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
            />
          </svg>
          Sent
        </span>
      </span>
    </Button>
  );
}
