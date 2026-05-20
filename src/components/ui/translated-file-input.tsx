"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type TranslatedFileInputProps = React.ComponentProps<typeof Input>;

export function TranslatedFileInput({ className, id, ...props }: TranslatedFileInputProps) {
  const { locale } = useLocale();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [name, setName] = React.useState("");

  return (
    <div className={cn("space-y-2", className)}>
      <Input
        ref={inputRef}
        id={id}
        type="file"
        className="sr-only"
        onChange={(e) => setName(e.target.files?.[0]?.name ?? "")}
        {...props}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-md border border-input bg-background px-3 text-sm font-medium shadow-xs hover:bg-accent"
          onClick={() => inputRef.current?.click()}
        >
          {t("common", "chooseFile", locale)}
        </button>
        <span className="text-sm text-muted-foreground">{name || t("common", "noFile", locale)}</span>
      </div>
    </div>
  );
}
