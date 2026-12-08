import { MonogramAvatar, StatusBadge } from "@/components/ui/material";
import { balanceState, formatMoney, shortBalanceLabel } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Currency } from "@prisma/client";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

const tone = { owed: "text-owed", owe: "text-owe", settled: "text-muted-foreground" } as const;

export function LoanRow({ id, title, balance, activity, currency }: { id: string; title: string; balance: number; activity: string; currency: Currency }) {
	const state = balanceState(balance);
	return (
		<li>
			<Link
				href={`/loans/${id}`}
				className='group flex min-h-[4.75rem] items-center gap-3 px-4 py-3.5 transition-all hover:bg-surface-low active:scale-[0.99] active:bg-surface sm:gap-3.5 sm:px-5'>
				<MonogramAvatar name={title} tone={state} />
				<div className='min-w-0 flex-1'>
					<p className='line-clamp-2 break-words text-[15px] font-semibold leading-snug text-foreground'>{title}</p>
					<p className='mt-0.5 text-xs text-muted-foreground sm:text-[13px]'>{activity}</p>
				</div>
				<div className='flex shrink-0 flex-col items-end gap-1 text-right'>
					<p className={cn("money text-[15px] font-semibold sm:text-base", tone[state])}>
						{state === "settled" ? "Settled" : formatMoney(balance, currency)}
					</p>
					{state !== "settled" && <StatusBadge tone={state}>{shortBalanceLabel[state]}</StatusBadge>}
				</div>
				<ChevronRight aria-hidden className='size-5 shrink-0 text-muted-foreground/65 transition-transform group-hover:translate-x-0.5' />
			</Link>
		</li>
	);
}

export function LoanList({ children, label }: { children: React.ReactNode; label: string }) {
	return (
		<ul aria-label={label} className='m3-elevation-1 divide-y divide-border/70 overflow-hidden rounded-3xl border border-border/80 bg-card'>
			{children}
		</ul>
	);
}
