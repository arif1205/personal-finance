import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

// Material Design 3 pill buttons with 44px+ touch targets and tonal state layers.
export const buttonVariants = cva(
	"inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[0.01em] transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 [&_svg]:size-[18px] [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				primary: "bg-primary text-primary-foreground m3-elevation-1 hover:bg-primary/92 hover:m3-elevation-2",
				tonal: "bg-secondary-container text-secondary-on-container hover:brightness-95 dark:hover:brightness-110",
				secondary: "border border-outline/65 bg-card text-foreground hover:bg-surface-low",
				ghost: "text-foreground hover:bg-foreground/[0.06]",
				danger: "border border-danger/50 bg-danger-container/50 text-danger hover:bg-danger-container",
				dangerSolid: "bg-danger text-white m3-elevation-1 hover:bg-danger/90 dark:text-background",
			},
			size: {
				md: "h-12 px-6 text-[15px]",
				sm: "h-11 px-4 text-sm",
				icon: "size-11",
			},
		},
		defaultVariants: { variant: "primary", size: "md" },
	}
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
	asChild?: boolean;
	pending?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant, size, asChild, pending, disabled, children, ...props }, ref) => {
		const Comp = asChild ? Slot : "button";
		return (
			<Comp
				ref={ref}
				className={cn(buttonVariants({ variant, size }), className)}
				disabled={disabled || pending}
				aria-busy={pending || undefined}
				{...props}>
				{pending ? (
					<>
						<span aria-hidden className='size-4 animate-spin rounded-full border-2 border-current border-t-transparent' />
						{children}
					</>
				) : (
					children
				)}
			</Comp>
		);
	}
);
Button.displayName = "Button";
