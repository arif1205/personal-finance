import { Button } from "@/components/ui/button";
import { listLoans } from "@/lib/loans";
import { balanceState } from "@/lib/money";
import { requireUser } from "@/lib/session";
import { HandCoins, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoanBrowser } from "./loan-browser";

export const metadata: Metadata = { title: "Loans" };

export default async function LoansPage() {
	const user = await requireUser();
	const loans = await listLoans(user.id);
	const openCount = loans.filter((l) => balanceState(l.balance) !== "settled").length;

	return (
		<div className='space-y-6'>
			<div className='flex flex-wrap items-center justify-between gap-4'>
				<div>
					<h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>Loans</h1>
					{loans.length > 0 && (
						<p className='mt-1 text-sm text-muted-foreground'>
							{loans.length} {loans.length === 1 ? "loan" : "loans"} · {openCount} open
						</p>
					)}
				</div>
				<Button asChild size='sm' className='hidden md:inline-flex'>
					<Link href='/loans/new'>
						<Plus aria-hidden />
						New loan
					</Link>
				</Button>
			</div>
			{loans.length === 0 ? (
				<div className='m3-elevation-1 rounded-3xl border border-dashed border-outline/50 bg-card px-6 py-12 text-center'>
					<div className='mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary-container text-secondary-on-container'>
						<HandCoins aria-hidden className='size-7' />
					</div>
					<p className='text-lg font-semibold'>No loans yet</p>
					<p className='mt-1 text-[15px] text-muted-foreground'>Add one when you lend or borrow money.</p>
					<Button asChild className='mt-6'>
						<Link href='/loans/new'>
							<Plus aria-hidden />
							Add a loan
						</Link>
					</Button>
				</div>
			) : (
				<LoanBrowser loans={loans} currency={user.currency} />
			)}
		</div>
	);
}
