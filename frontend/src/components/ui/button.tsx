import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold uppercase tracking-[0.3em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#7C6FFF] to-[#FF8F45] text-[#040510] shadow-[0_18px_58px_-22px_rgba(124,111,255,0.8)] hover:shadow-[0_22px_70px_-20px_rgba(255,143,69,0.85)]",
        secondary:
          "border border-[#7C6FFF]/60 bg-[#040510]/75 text-[#7C6FFF] hover:border-[#FF8F45] hover:text-white",
        outline:
          "border border-slate-600 bg-transparent text-slate-200 hover:border-[#7C6FFF] hover:text-[#7C6FFF]",
        ghost: "text-slate-300 hover:bg-[#040510]/60",
        destructive: "bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-400",
        accent:
          "bg-gradient-to-r from-[#7C6FFF] to-[#FF8F45] text-[#040510] hover:from-[#9b8aff] hover:to-[#ffa866]",
        link: "text-[#7C6FFF] underline-offset-4 hover:underline"
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[11px]",
        lg: "h-12 px-8 text-base",
        icon: "h-11 w-11"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };



