import { authedRoute } from "@/lib/api";
import { addTransaction } from "@/lib/loans";
import { transactionSchema } from "@/lib/validations/loans";

export const POST = authedRoute<{ id: string }>(async ({ userId, req, params }) =>
	addTransaction(userId, params.id, transactionSchema.parse(await req.json()))
);
