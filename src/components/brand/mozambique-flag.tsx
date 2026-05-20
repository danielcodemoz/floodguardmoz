import { cn } from "@/lib/utils";

/** Simplified Mozambique flag for inline UI. */
export function MozambiqueFlag({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 90 60"
      className={cn("aspect-[3/2] w-auto shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/15", className)}
      aria-hidden
    >
      <rect width="90" height="60" fill="#FCE100" />
      <rect width="90" height="40" fill="#000000" />
      <rect width="90" height="20" fill="#007168" />
      <path fill="#DE0000" d="M0 0 L32 30 L0 60 Z" />
      <path fill="#fff" d="M0 18 H32 V20 H0 Z M0 40 H32 V42 H0 Z" />
      <circle cx="12" cy="30" r="5" fill="#FCE100" />
    </svg>
  );
}
