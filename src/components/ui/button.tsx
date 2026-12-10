import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../utils/cn"

const buttonVariants = cva(
  /**
   * Base matches our .build-button CSS exactly so the raw shadcn primitive
   * sits seamlessly inside the existing design system.
   *
   * Flat (no radius — our project is flat). 13px / semibold / 0.01em
   * tracking / line-height 1 / 10px gap / 14px×22px padding / 1px steel
   * border / 0.25s color transition. Focus-visible is handled by our global
   * :focus-visible rule (blue outline, 3px offset) — we do NOT add a ring
   * here to avoid double-focus. SVG icon size is left to the caller because
   * our buttons use varied icon sizes (15–22px).
   */
  "inline-flex items-center justify-center gap-[0.625rem] whitespace-nowrap text-[0.8125rem] font-semibold tracking-[0.01em] leading-none border border-border transition-colors duration-250 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        /** Our default: paper surface, ink text, steel border.
         * Nav/contact CTAs override the border to paper via their own
         * className, so the primitive stays neutral here. */
        light: "bg-[var(--paper)] text-[var(--ink)]",
        ghost: "bg-transparent text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "px-[1.375rem] py-[0.875rem]",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "light",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
