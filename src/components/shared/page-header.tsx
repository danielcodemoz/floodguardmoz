"use client";

import type { ReactNode } from "react";
import { ExportPdfButton } from "@/components/export/export-pdf-button";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  children,
  className,
  showExport = true,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
  showExport?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        {children}
      </div>
      {showExport ? <ExportPdfButton className="shrink-0 self-start" /> : null}
    </div>
  );
}
