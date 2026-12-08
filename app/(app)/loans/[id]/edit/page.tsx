import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditLoanForm } from "./edit-loan-form";

export const metadata: Metadata = { title: "Edit loan" };

export default async function EditLoanPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const user = await requireUser();
	const loan = await db.loan.findFirst({
		where: { id, userId: user.id },
		select: { id: true, title: true, description: true, balance: true, _count: { select: { transactions: true } } },
	});
	if (!loan) notFound();

	return (
		<div className='mx-auto max-w-xl space-y-6'>
			<div>
				<Link
					href={`/loans/${id}`}
					className='-ml-2 inline-flex h-11 max-w-full items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground'>
					<ChevronLeft aria-hidden className='size-4 shrink-0' />
					<span className='truncate'>{loan.title}</span>
				</Link>
				<h1 className='mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>Edit loan</h1>
			</div>
			<EditLoanForm loan={{ id: loan.id, title: loan.title, description: loan.description ?? "", balance: loan.balance, payments: loan._count.transactions }} currency={user.currency} />
		</div>
	);
}
