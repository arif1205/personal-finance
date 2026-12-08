import { cn } from "@/lib/utils";
import { Wallet } from "lucide-react";

type Tone = "owed" | "owe" | "settled" | "primary" | "neutral";

const avatarTone: Record<Tone, string> = {
	owed: "bg-owed-container text-owed",
	owe: "bg-owe-container text-owe",
	settled: "bg-surface-high text-muted-foreground",
	primary: "bg-primary-container text-primary-on-container",
	neutral: "bg-secondary-container text-secondary-on-container",
};

const badgeTone: Record<Tone, string> = {
	owed: "bg-owed-container text-owed",
	owe: "bg-owe-container text-owe",
	settled: "bg-surface text-muted-foreground",
	primary: "bg-primary-container text-primary-on-container",
	neutral: "bg-secondary-container text-secondary-on-container",
};

export function getInitials(name: string) {
	const cleaned = name.trim();
	if (!cleaned) return "?";
	const parts = cleaned.split(/\s+/).filter(Boolean);
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** Material 3 brand badge used in navigation and auth screens. */
export function BrandMark({ className }: { className?: string }) {
	return (
		<span
			aria-hidden
			className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-container text-primary-on-container m3-elevation-1", className)}>
			<Wallet className='size-5' />
		</span>
	);
}

/** Material 3 tonal monogram avatar for people, accounts, and counterparties. */
export function MonogramAvatar({ name, tone = "neutral", size = "md", className }: { name: string; tone?: Tone; size?: "sm" | "md" | "lg"; className?: string }) {
	const sizes = { sm: "size-9 text-xs", md: "size-11 text-sm", lg: "size-14 text-lg" } as const;
	return (
		<span
			aria-hidden
			className={cn("inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold tracking-wide", avatarTone[tone], sizes[size], className)}>
			{getInitials(name)}
		</span>
	);
}

/** Material 3 tonal pill badge for balance states and metadata tags. */
export function StatusBadge({ tone = "neutral", children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
	return (
		<span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-[0.01em]", badgeTone[tone], className)}>
			{children}
		</span>
	);
}
