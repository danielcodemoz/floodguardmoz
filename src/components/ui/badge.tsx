import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline:
          "border-slate-300 bg-white text-slate-800 shadow-sm dark:border-border dark:bg-background dark:text-foreground",
        success: "border-emerald-700 bg-emerald-600 text-white dark:border-emerald-500",
        warning: "border-amber-700 bg-amber-600 text-white dark:border-amber-500",
        moderate: "border-orange-700 bg-orange-600 text-white dark:border-orange-500",
        danger: "border-rose-700 bg-rose-600 text-white dark:border-rose-500",
        extreme: "border-rose-800 bg-rose-700 text-white shadow-sm dark:border-rose-500",
        info: "border-sky-700 bg-sky-600 text-white dark:border-sky-500",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
