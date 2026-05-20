import Link from "next/link";
import { CloudRain } from "lucide-react";
import { cn } from "@/lib/utils";
import { MozambiqueFlag } from "@/components/brand/mozambique-flag";

type BrandMarkProps = {
  className?: string;
  href?: string;
  compact?: boolean;
  iconOnly?: boolean;
  onDark?: boolean;
};

export function BrandMark({
  className,
  href = "/",
  compact = false,
  iconOnly = false,
  onDark = false,
}: BrandMarkProps) {
  const content = (
    <div className={cn("flex items-center gap-2.5", iconOnly && "justify-center gap-0", className)}>
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 shadow-md shadow-sky-500/30",
          compact || iconOnly ? "h-9 w-9" : "h-10 w-10",
        )}
        title={iconOnly ? "FloodGuard Mozambique" : undefined}
      >
        <CloudRain className="h-5 w-5 text-white" strokeWidth={2.25} />
      </div>
      {!iconOnly && (
        <>
          <MozambiqueFlag className={compact ? "h-5" : "h-6"} />
          <div className={cn("leading-tight", compact ? "text-sm" : "text-lg")}>
            <span className={cn("font-bold", onDark ? "text-sky-300" : "text-primary")}>FloodGuard</span>{" "}
            <span className={cn("font-semibold", onDark ? "text-slate-200" : "text-foreground")}>Mozambique</span>
          </div>
        </>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="transition-opacity hover:opacity-90">
        {content}
      </Link>
    );
  }
  return content;
}
