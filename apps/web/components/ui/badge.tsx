import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-sm py-0.5 text-caption font-ui-label font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-primary-container text-on-primary-container",
        secondary:
          "bg-secondary-container text-on-secondary-container",
        tertiary:
          "bg-tertiary-container text-on-tertiary-container",
        outline:
          "border border-outline-variant text-on-surface-variant",
        amber:
          "bg-primary-fixed text-on-primary-fixed-variant",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
