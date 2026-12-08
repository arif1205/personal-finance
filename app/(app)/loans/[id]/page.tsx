import { MonogramAvatar, StatusBadge } from "@/components/ui/material";
import { db } from "@/lib/db";
import { amountSize, balanceDelta, balanceState, formatMoney, methodLabel, txLabel } from "@/lib/money";
import { formatDate, getTimeZone, requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordPayment } from "./record-payment";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ all?: string }> };

const PAGE = 30;
const headline = { owed: "Owes you", owe: "You owe them", settled: "All settled" } as const;
const tone = { owed: "text-owed", owe: "text-owe", settled: "text-muted-foreground" } as const;

async function getLoan(id: string) {
	const user = await requireUser();
	const loan = await db.loan.findFirst({
		where: { id, userId: user.id },
		include: { transactions: { orderBy: [{ date: "asc" }, { createdAt: "asc" }] } },
	});
	if (!loan) notFound();
	return { user, loan };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { loan } = await getLoan((await params).id);
	return { title: loan.title };
}

export default async function LoanPage({ params, searchParams }: Props) {
	const [{ user, loan }, { all }, tz] = await Promise.all([params.then((p) => getLoan(p.id)), searchParams, getTimeZone()]);
	const state = balanceState(loan.balance);

	let running = 0;
	let totalGiven = 0;
	let totalGot = 0;
	const history = loan.transactions
		.map((t) => {
			if (t.type === "CREDIT") totalGiven += t.amount;
			else totalGot += t.amount;
			return { ...t, after: (running += balanceDelta(t.type, t.amount)) };
		})
		.reverse();
	const shown = all ? history : history.slice(0, PAGE);

	const months: { label: string; items: typeof shown }[] = [];
	for (const t of shown) {
		const label = formatDate(t.date, tz, { month: "long", year: "numeric" });
		if (months.at(-1)?.label !== label) months.push({ label, items: [] });
		months.at(-1)!.items.push(t);
	}

	return (
		<div className='space-y-8'>
			<div className='space-y-4'>
				<div className='flex items-center justify-between gap-3'>
					<Link
						href='/loans'
						className='-ml-2 inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground'>
						<ChevronLeft aria-hidden className='size-4' />
						Loans
					</Link>
					<Link
						href={`/loans/${loan.id}/edit`}
						aria-label='Edit loan name, note or delete loan'
						className='inline-flex h-11 items-center gap-2 rounded-full border border-outline/60 bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-low'>
						<Pencil aria-hidden className='size-4' />
						<span>Edit</span>
					</Link>
				</div>

				<section aria-label='Loan summary' className='m3-elevation-1 rounded-3xl border border-border/80 bg-card p-4 sm:p-7'>
					<div className='flex items-start gap-4'>
						<MonogramAvatar name={loan.title} tone={state} size='lg' />
						<div className='min-w-0 flex-1'>
							<StatusBadge tone={state} className='mb-2'>
								{headline[state]}
							</StatusBadge>
							<h1 className={cn("min-w-0 break-words font-semibold leading-tight tracking-tight", loan.title.length > 50 ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl")}>
								{loan.title}
							</h1>
						</div>
					</div>

					{loan.description && (
						<p className='mt-4 line-clamp-4 whitespace-pre-line break-words rounded-2xl bg-surface-low px-4 py-3 text-sm leading-relaxed text-muted-foreground'>
							{loan.description}
						</p>
					)}

					<div className='mt-6 flex flex-wrap items-end justify-between gap-4 border-t pt-5'>
						<div>
							<p className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>Current balance</p>
							<p className={cn("money mt-1 font-semibold tracking-tight", amountSize(formatMoney(loan.balance, user.currency)), tone[state])}>
								{formatMoney(loan.balance, user.currency)}
							</p>
						</div>
						<div className='flex flex-wrap gap-2'>
							<div className='rounded-2xl bg-surface-low px-3.5 py-2'>
								<p className='text-[11px] font-medium uppercase tracking-wider text-muted-foreground'>Given</p>
								<p className='money text-sm font-semibold text-foreground'>{formatMoney(totalGiven, user.currency)}</p>
							</div>
							<div className='rounded-2xl bg-surface-low px-3.5 py-2'>
								<p className='text-[11px] font-medium uppercase tracking-wider text-muted-foreground'>Got</p>
								<p className='money text-sm font-semibold text-foreground'>{formatMoney(totalGot, user.currency)}</p>
							</div>
						</div>
					</div>
				</section>
			</div>

			<div className='grid gap-6 lg:grid-cols-12 lg:items-start'>
				<div className='lg:sticky lg:top-6 lg:col-span-5'>
					<RecordPayment loanId={loan.id} name={loan.title} balance={loan.balance} currency={user.currency} lastMethod={loan.transactions.at(-1)?.method} />
				</div>

				<section aria-labelledby='history' className='space-y-4 lg:col-span-7'>
					<div className='flex items-center justify-between gap-2'>
						<h2 id='history' className='text-xl font-semibold tracking-tight'>
							History <span className='money font-normal text-muted-foreground'>({history.length})</span>
						</h2>
					</div>
					{history.length === 0 ? (
						<p className='rounded-3xl border border-dashed border-outline/50 bg-card px-6 py-10 text-center text-sm text-muted-foreground'>
							No payments yet. Record the first one.
						</p>
					) : (
						months.map((month) => (
							<div key={month.label} className='space-y-2'>
								<h3 className='px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>{month.label}</h3>
								<ul className='m3-elevation-1 divide-y divide-border/70 overflow-hidden rounded-3xl border border-border/80 bg-card'>
									{month.items.map((t) => {
										const isGot = t.type === "DEBIT";
										return (
											<li key={t.id}>
												<Link
													href={`/loans/${loan.id}/payments/${t.id}`}
													className='group flex items-start gap-3.5 px-4 py-4 transition-colors hover:bg-surface-low active:bg-surface sm:px-5'>
													<span
														aria-hidden
														className={cn(
															"mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full",
															isGot ? "bg-owed-container text-owed" : "bg-owe-container text-owe"
														)}>
														{isGot ? <ArrowDownLeft className='size-4' /> : <ArrowUpRight className='size-4' />}
													</span>
													<div className='min-w-0 flex-1'>
														<p className='text-[15px] font-semibold text-foreground'>
															{txLabel[t.type]} <span className='money'>{formatMoney(t.amount, user.currency)}</span>
														</p>
														<p className='mt-0.5 text-xs text-muted-foreground sm:text-[13px]'>
															{formatDate(t.date, tz, { day: "numeric", month: "short" })} · {methodLabel[t.method]}
															{t.methodDetails && ` (${t.methodDetails})`}
														</p>
														{t.description && <p className='mt-1.5 line-clamp-2 break-words text-sm text-foreground/90'>{t.description}</p>}
														{t.transactionId && (
															<span className='mt-1.5 inline-block break-all rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground'>
																Ref {t.transactionId}
															</span>
														)}
													</div>
													<div className='shrink-0 text-right'>
														<p className='text-[11px] font-medium text-muted-foreground'>Balance after</p>
														<p className={cn("money text-sm font-semibold", tone[balanceState(t.after)])}>
															{balanceState(t.after) === "settled" ? "Settled" : formatMoney(t.after, user.currency)}
														</p>
													</div>
													<ChevronRight aria-hidden className='mt-2 size-5 shrink-0 text-muted-foreground/65 transition-transform group-hover:translate-x-0.5' />
												</Link>
											</li>
										);
									})}
								</ul>
							</div>
						))
					)}
					{!all && history.length > PAGE && (
						<Link
							href={`/loans/${loan.id}?all=1#history`}
							scroll={false}
							className='flex h-12 items-center justify-center rounded-full border border-outline/60 bg-card text-sm font-medium transition-colors hover:bg-surface-low'>
							Show all {history.length} payments
						</Link>
					)}
				</section>
			</div>
		</div>
	);
}
