import { authedRoute } from "@/lib/api";
import { createLoan, getLoans } from "@/lib/loans";
import { createLoanSchema } from "@/lib/validations/loans";

export const GET = authedRoute(({ userId }) => getLoans(userId));

export const POST = authedRoute(async ({ userId, req }) => createLoan(userId, createLoanSchema.parse(await req.json())));
