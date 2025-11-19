import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.34em]",
  {
    variants: {
      variant: {
        open: "border-[#22C55E]/70 bg-[#22C55E]/18 text-[#22C55E]",
        locked: "border-[#94A3B8]/70 bg-[#94A3B8]/18 text-[#94A3B8]",
        reveal: "border-[#FACC15]/70 bg-[#FACC15]/18 text-[#FACC15] animate-pulse-glow",
        result: "border-[#38BDF8]/70 bg-[#38BDF8]/18 text-[#38BDF8]",
        push: "border-[#F97316]/70 bg-[#F97316]/18 text-[#F97316]",
        cancelled: "border-[#EF4444]/70 bg-[#EF4444]/18 text-[#EF4444]",
        muted: "border-slate-600 bg-slate-900/70 text-slate-300",
        primary: "border-[#7C6FFF]/70 bg-[#7C6FFF]/15 text-[#7C6FFF]",
        apex: "border-[#7C6FFF]/70 bg-[#7C6FFF]/15 text-[#7C6FFF]",
        surge: "border-[#FF8F45]/70 bg-[#FF8F45]/15 text-[#FF8F45]",
        drift: "border-[#52FFC8]/70 bg-[#52FFC8]/15 text-[#52FFC8]"
      }
    },
    defaultVariants: {
      variant: "primary"
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };



