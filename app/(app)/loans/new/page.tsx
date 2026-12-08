import { requireUser } from "@/lib/session";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { NewLoanForm } from "./new-loan-form";

export const metadata: Metadata = { title: "New loan" };

export default async function NewLoanPage() {
	const user = await requireUser();
	return (
		<div className='mx-auto max-w-xl space-y-6'>
			<div>
				<Link
					href='/loans'
					className='-ml-2 inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground'>
					<ChevronLeft aria-hidden className='size-4' />
					Loans
				</Link>
				<h1 className='mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>New loan</h1>
				<p className='mt-1.5 text-[15px] text-muted-foreground'>Start with the first payment. You can record more later.</p>
			</div>
			<NewLoanForm currency={user.currency} />
		</div>
	);
}
