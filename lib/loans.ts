import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import { NotFoundError } from "./api";
import { db } from "./db";
import { balanceDelta, fromDateInput } from "./money";
import { formatDate, getTimeZone } from "./session";
import type { createLoanSchema, transactionSchema } from "./validations/loans";

export type LoanListItem = { id: string; title: string; balance: number; activity: string };

/** Loans newest-activity first, with a ready-to-show "last activity" line. */
export async function listLoans(userId: string): Promise<LoanListItem[]> {
	const [loans, tz] = await Promise.all([
		db.loan.findMany({
			where: { userId },
			orderBy: { updatedAt: "desc" },
			select: {
				id: true,
				title: true,
				balance: true,
				transactions: { orderBy: { date: "desc" }, take: 1, select: { date: true } },
			},
		}),
		getTimeZone(),
	]);
	return loans.map(({ transactions, ...loan }) => ({
		...loan,
		activity: transactions[0] ? `Last payment ${formatDate(transactions[0].date, tz)}` : "No payments yet",
	}));
}

type Tx = z.output<typeof transactionSchema>;

export const getLoans = (userId: string) =>
	db.loan.findMany({
		where: { userId },
		orderBy: { updatedAt: "desc" },
		select: { id: true, title: true, description: true, balance: true, status: true, updatedAt: true },
	});

export async function getLoan(userId: string, id: string) {
	const loan = await db.loan.findFirst({
		where: { id, userId },
		include: { transactions: { orderBy: [{ date: "asc" }, { createdAt: "asc" }] } },
	});
	if (!loan) throw new NotFoundError("This loan no longer exists.");
	return loan;
}

export async function createLoan(userId: string, { title, description, transaction }: z.output<typeof createLoanSchema>) {
	const loan = await db.loan.create({
		data: {
			title,
			description,
			userId,
			balance: balanceDelta(transaction.type, transaction.amount),
			transactions: { create: { ...transaction, date: fromDateInput(transaction.date) } },
		},
		select: { id: true },
	});
	return { id: loan.id };
}

export function addTransaction(userId: string, loanId: string, tx: Tx) {
	return db.$transaction(async (db) => {
		const loan = await db.loan.findFirst({ where: { id: loanId, userId }, select: { id: true } });
		if (!loan) throw new NotFoundError("This loan no longer exists.");
		await db.transaction.create({ data: { ...tx, date: fromDateInput(tx.date), loanId: loan.id } });
		const updated = await db.loan.update({
			where: { id: loan.id },
			data: { balance: { increment: balanceDelta(tx.type, tx.amount) } },
			select: { balance: true },
		});
		return { balance: updated.balance };
	});
}

async function ownedTransaction(tx: Prisma.TransactionClient, loanId: string, txId: string, userId: string) {
	const found = await tx.transaction.findFirst({ where: { id: txId, loanId, loan: { userId } } });
	if (!found) throw new NotFoundError("This payment no longer exists.");
	return found;
}

// Balance changes by (new effect − old effect) so it stays equal to the sum of payments.
export function editTransaction(userId: string, loanId: string, txId: string, input: Tx) {
	return db.$transaction(async (tx) => {
		const old = await ownedTransaction(tx, loanId, txId, userId);
		await tx.transaction.update({ where: { id: old.id }, data: { ...input, date: fromDateInput(input.date) } });
		await tx.loan.update({
			where: { id: loanId },
			data: { balance: { increment: balanceDelta(input.type, input.amount) - balanceDelta(old.type, old.amount) } },
		});
	});
}

export function deleteTransaction(userId: string, loanId: string, txId: string) {
	return db.$transaction(async (tx) => {
		const old = await ownedTransaction(tx, loanId, txId, userId);
		await tx.transaction.delete({ where: { id: old.id } });
		await tx.loan.update({ where: { id: loanId }, data: { balance: { increment: -balanceDelta(old.type, old.amount) } } });
	});
}
