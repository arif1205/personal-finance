import { authedRoute } from "@/lib/api";
import { deleteTransaction, editTransaction } from "@/lib/loans";
import { transactionSchema } from "@/lib/validations/loans";

type Params = { id: string; txId: string };

export const PATCH = authedRoute<Params>(async ({ userId, req, params }) =>
	editTransaction(userId, params.id, params.txId, transactionSchema.parse(await req.json()))
);

export const DELETE = authedRoute<Params>(({ userId, params }) => deleteTransaction(userId, params.id, params.txId));
