import { LoanList, LoanRow } from "@/components/app/loan-row";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/material";
import { listLoans } from "@/lib/loans";
import { balanceState, formatMoney } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, HandCoins, Plus, Scale } from "lucide-react";
import Link from "next/link";

export default async function HomePage() {
	const user = await requireUser();
	const loans = await listLoans(user.id);
	const open = loans.filter((l) => balanceState(l.balance) !== "settled");
	const owedLoans = open.filter((l) => l.balance > 0);
	const oweLoans = open.filter((l) => l.balance < 0);
	const owedToYou = owedLoans.reduce((s, l) => s + l.balance, 0);
	const youOwe = oweLoans.reduce((s, l) => s - l.balance, 0);
	const net = owedToYou - youOwe;
	const netState = balanceState(net);
	const totalVolume = owedToYou + youOwe;
	const owedPct = totalVolume > 0 ? Math.round((owedToYou / totalVolume) * 100) : 50;

	if (loans.length === 0) {
		return (
			<section className='py-6 sm:py-10'>
				<div className='m3-elevation-1 rounded-3xl border border-border/80 bg-card p-7 sm:p-10'>
					<div className='mb-6 flex size-14 items-center justify-center rounded-2xl bg-primary-container text-primary-on-container'>
						<HandCoins aria-hidden className='size-7' />
					</div>
					<h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>Nothing to track yet</h1>
					<p className='mt-3 max-w-lg text-[16px] leading-relaxed text-muted-foreground'>
						Add a loan when you lend money to someone or borrow from them. Each payment after that updates what is left.
					</p>
					<div className='mt-8 flex flex-wrap gap-3'>
						<Button asChild className='w-full sm:w-auto'>
							<Link href='/loans/new'>
								<Plus aria-hidden />
								Add your first loan
							</Link>
						</Button>
					</div>
				</div>
			</section>
		);
	}

	const firstName = user.name?.trim().split(/\s+/)[0];

	return (
		<div className='space-y-8'>
			<header className='flex flex-wrap items-end justify-between gap-4'>
				<div>
					<div className='mb-2 flex flex-wrap items-center gap-2'>
						<StatusBadge tone={open.length === 0 ? "settled" : "primary"}>
							{open.length === 0 ? "Every loan is settled" : `${open.length} open ${open.length === 1 ? "loan" : "loans"}`}
						</StatusBadge>
					</div>
					<h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>
						{firstName ? `Welcome back, ${firstName}` : "Overview"}
					</h1>
				</div>
				<Button asChild variant='tonal' size='sm' className='hidden md:inline-flex'>
					<Link href='/loans/new'>
						<Plus aria-hidden />
						New loan
					</Link>
				</Button>
			</header>

			<section aria-labelledby='totals' className='space-y-4'>
				<h2 id='totals' className='sr-only'>
					Balance summary
				</h2>
				<div className='grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4'>
					<div className='m3-elevation-1 rounded-3xl border border-border/80 bg-card p-4 sm:p-6'>
						<div className='flex items-center justify-between gap-2'>
							<span className='inline-flex size-9 items-center justify-center rounded-xl bg-owed-container text-owed sm:size-11 sm:rounded-2xl'>
								<ArrowDownLeft aria-hidden className='size-4 sm:size-5' />
							</span>
							<StatusBadge tone='owed'>
								{owedLoans.length} {owedLoans.length === 1 ? "loan" : "loans"}
							</StatusBadge>
						</div>
						<p className='mt-3 text-xs font-medium text-muted-foreground sm:mt-4 sm:text-sm'>People owe you</p>
						<p className={cn("money mt-1 truncate font-semibold tracking-tight text-owed text-[clamp(1.2rem,5vw,1.75rem)] sm:text-3xl", formatMoney(owedToYou, user.currency).length <= 10 && "md:text-4xl")}>
							{formatMoney(owedToYou, user.currency)}
						</p>
					</div>

					<div className='m3-elevation-1 rounded-3xl border border-border/80 bg-card p-4 sm:p-6'>
						<div className='flex items-center justify-between gap-2'>
							<span className='inline-flex size-9 items-center justify-center rounded-xl bg-owe-container text-owe sm:size-11 sm:rounded-2xl'>
								<ArrowUpRight aria-hidden className='size-4 sm:size-5' />
							</span>
							<StatusBadge tone='owe'>
								{oweLoans.length} {oweLoans.length === 1 ? "loan" : "loans"}
							</StatusBadge>
						</div>
						<p className='mt-3 text-xs font-medium text-muted-foreground sm:mt-4 sm:text-sm'>You owe</p>
						<p className={cn("money mt-1 truncate font-semibold tracking-tight text-owe text-[clamp(1.2rem,5vw,1.75rem)] sm:text-3xl", formatMoney(youOwe, user.currency).length <= 10 && "md:text-4xl")}>
							{formatMoney(youOwe, user.currency)}
						</p>
					</div>
				</div>

				<div className='rounded-3xl border border-border/75 bg-surface-low p-5 sm:px-6'>
					<div className='flex flex-wrap items-center justify-between gap-3'>
						<div className='flex items-center gap-3'>
							<span className='inline-flex size-10 items-center justify-center rounded-2xl bg-secondary-container text-secondary-on-container'>
								<Scale aria-hidden className='size-5' />
							</span>
							<div>
								<p className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>Net position</p>
								<p className='text-sm font-medium text-foreground'>
									{netState === "owed" ? "Net owed to you" : netState === "owe" ? "Net you owe" : "Even balance"}
								</p>
							</div>
						</div>
						<p
							className={cn(
								"money text-xl font-semibold sm:text-2xl",
								netState === "owed" ? "text-owed" : netState === "owe" ? "text-owe" : "text-muted-foreground"
							)}>
							{netState === "settled" ? formatMoney(0, user.currency) : formatMoney(net, user.currency)}
						</p>
					</div>

					{totalVolume > 0 && (
						<div className='mt-4 space-y-1.5'>
							<div aria-hidden className='flex h-2.5 w-full overflow-hidden rounded-full bg-surface-high'>
								<div className='bg-owed transition-all duration-300' style={{ width: `${owedPct}%` }} />
								<div className='bg-owe transition-all duration-300' style={{ width: `${100 - owedPct}%` }} />
							</div>
							<div className='flex justify-between text-xs text-muted-foreground'>
								<span>Receivable {owedPct}%</span>
								<span>Payable {100 - owedPct}%</span>
							</div>
						</div>
					)}
				</div>
			</section>

			<section aria-labelledby='recent' className='space-y-3.5'>
				<div className='flex flex-wrap items-center justify-between gap-3'>
					<div>
						<h2 id='recent' className='text-xl font-semibold tracking-tight'>
							Recent activity
						</h2>
						<p className='mt-0.5 text-sm text-muted-foreground'>Choose a loan to record a payment.</p>
					</div>
					<Button asChild variant='ghost' size='sm'>
						<Link href='/loans'>
							All loans ({loans.length})
							<ArrowRight aria-hidden />
						</Link>
					</Button>
				</div>
				<LoanList label='Recently updated loans'>
					{loans.slice(0, 5).map((loan) => (
						<LoanRow key={loan.id} {...loan} currency={user.currency} />
					))}
				</LoanList>
			</section>
		</div>
	);
}
