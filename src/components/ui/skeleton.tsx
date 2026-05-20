import * as React from "react";
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-white/40 via-white/10 to-white/40 dark:from-white/10 dark:via-white/5 dark:to-white/10",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
