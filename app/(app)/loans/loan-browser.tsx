"use client";

import { LoanList, LoanRow } from "@/components/app/loan-row";
import { Button } from "@/components/ui/button";
import type { LoanListItem } from "@/lib/loans";
import { balanceState, type BalanceState } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Currency } from "@prisma/client";
import { ArrowUpDown, Check, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

const filters: { value: BalanceState | "all"; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "owed", label: "Owe you" },
	{ value: "owe", label: "You owe" },
	{ value: "settled", label: "Settled" },
];

type SortMode = "recent" | "amount" | "name";
const sortOptions: { value: SortMode; label: string }[] = [
	{ value: "recent", label: "Recent" },
	{ value: "amount", label: "Highest amount" },
	{ value: "name", label: "Name A–Z" },
];

export function LoanBrowser({ loans, currency }: { loans: LoanListItem[]; currency: Currency }) {
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<BalanceState | "all">("all");
	const [sort, setSort] = useState<SortMode>("recent");

	const counts = useMemo(() => {
		const c = { all: loans.length, owed: 0, owe: 0, settled: 0 };
		loans.forEach((l) => c[balanceState(l.balance)]++);
		return c;
	}, [loans]);

	const q = query.trim().toLocaleLowerCase();
	const shown = useMemo(() => {
		const filtered = loans.filter((l) => (filter === "all" || balanceState(l.balance) === filter) && (!q || l.title.toLocaleLowerCase().includes(q)));
		if (sort === "amount") return [...filtered].sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));
		if (sort === "name") return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
		return filtered;
	}, [loans, filter, q, sort]);

	return (
		<div className='space-y-4'>
			<div className='relative'>
				<label htmlFor='loan-search' className='sr-only'>
					Search loans by name
				</label>
				<Search aria-hidden className='pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground' />
				<input
					id='loan-search'
					type='search'
					placeholder='Search by name'
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					autoComplete='off'
					className='m3-elevation-1 h-[3.25rem] w-full rounded-full border border-outline/45 bg-card pl-12 pr-12 text-base text-foreground placeholder:text-muted-foreground/75 transition-colors hover:border-foreground/50 focus:border-primary'
				/>
				{query && (
					<button
						type='button'
						aria-label='Clear search'
						onClick={() => setQuery("")}
						className='absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground'>
						<X aria-hidden className='size-4' />
					</button>
				)}
			</div>

			<fieldset>
				<legend className='sr-only'>Show</legend>
				<div className='grid grid-cols-4 gap-1 rounded-2xl bg-surface p-1.5'>
					{filters.map((f) => {
						const active = filter === f.value;
						return (
							<label
								key={f.value}
								className={cn(
									"flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-center text-xs font-medium leading-tight text-muted-foreground transition-all sm:flex-row sm:gap-1.5 sm:text-sm",
									"hover:bg-foreground/[0.04] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
									active && "m3-elevation-1 bg-card font-semibold text-foreground"
								)}>
								<input type='radio' name='filter' value={f.value} checked={active} onChange={() => setFilter(f.value)} className='sr-only' />
								<span className='inline-flex items-center gap-1'>
									{active && <Check aria-hidden className='hidden size-3.5 text-primary sm:inline' />}
									{f.label}
								</span>
								<span
									className={cn(
										"money rounded-full px-1.5 py-0.5 text-[11px] font-medium",
										active ? "bg-secondary-container text-secondary-on-container" : "bg-surface-high text-muted-foreground"
									)}>
									{counts[f.value]}
								</span>
							</label>
						);
					})}
				</div>
			</fieldset>

			<div className='flex flex-wrap items-center justify-between gap-2'>
				<p aria-live='polite' className='text-xs font-medium text-muted-foreground'>
					{shown.length} {shown.length === 1 ? "loan" : "loans"} shown
				</p>
				<div className='no-scrollbar flex items-center gap-1.5 overflow-x-auto' role='group' aria-label='Sort loans'>
					<ArrowUpDown aria-hidden className='size-3.5 shrink-0 text-muted-foreground' />
					{sortOptions.map((opt) => (
						<button
							key={opt.value}
							type='button'
							aria-pressed={sort === opt.value}
							onClick={() => setSort(opt.value)}
							className={cn(
								"h-9 shrink-0 rounded-full px-3 text-xs font-medium transition-colors",
								sort === opt.value
									? "bg-secondary-container text-secondary-on-container"
									: "text-muted-foreground hover:bg-surface hover:text-foreground"
							)}>
							{opt.label}
						</button>
					))}
				</div>
			</div>

			{shown.length > 0 ? (
				<LoanList label='Loans'>
					{shown.map((loan) => (
						<LoanRow key={loan.id} {...loan} currency={currency} />
					))}
				</LoanList>
			) : (
				<div className='rounded-3xl border border-dashed border-outline/50 bg-card px-6 py-12 text-center'>
					<p className='text-base font-semibold'>No loans match</p>
					<p className='mt-1 text-sm text-muted-foreground'>{q ? "Try a shorter name, or clear the search." : "Nothing in this group yet."}</p>
					{(q || filter !== "all") && (
						<Button
							type='button'
							variant='tonal'
							size='sm'
							className='mt-4'
							onClick={() => {
								setQuery("");
								setFilter("all");
							}}>
							Clear filters
						</Button>
					)}
				</div>
			)}
		</div>
	);
}
