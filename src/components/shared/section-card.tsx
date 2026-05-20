import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const accents = {
  amber: "before:bg-amber-500",
  sky: "before:bg-sky-500",
  emerald: "before:bg-emerald-500",
  slate: "before:bg-slate-400",
} as const;

export function SectionCard({
  title,
  description,
  tone = "slate",
  children,
  className,
}: {
  title: string;
  description?: string;
  tone?: keyof typeof accents;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden border-border shadow-sm before:absolute before:left-0 before:top-0 before:h-full before:w-1",
        accents[tone],
        className,
      )}
    >
      <CardHeader className="pb-3 pl-5">
        <CardTitle className="text-lg font-semibold text-foreground">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="pt-0 pl-5">{children}</CardContent>
    </Card>
  );
}
