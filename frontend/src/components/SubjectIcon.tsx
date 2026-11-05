import { Atom, Cpu, Sigma } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/utils";

const ICONS: Record<string, LucideIcon> = {
  cpu: Cpu,
  sigma: Sigma,
  atom: Atom,
};

export function SubjectIcon({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) {
  const Icon = ICONS[icon] ?? Cpu;
  return <Icon className={cn("h-5 w-5", className)} aria-hidden="true" />;
}
