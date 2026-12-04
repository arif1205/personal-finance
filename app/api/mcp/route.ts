import { knownError } from "@/lib/api";
import { userForToken } from "@/lib/api-token";
import { addTransaction, createLoan, deleteTransaction, editTransaction, getLoan, getLoans } from "@/lib/loans";
import { createLoanSchema, transactionSchema } from "@/lib/validations/loans";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const id = z.string().min(1).max(40);
const tx = transactionSchema.shape;
const txHelp = "type: CREDIT = I gave them money (balance goes up), DEBIT = I got money from them (balance goes down). date: YYYY-MM-DD.";

async function result(run: () => Promise<unknown>): Promise<CallToolResult> {
	try {
		return { content: [{ type: "text", text: JSON.stringify((await run()) ?? { ok: true }) }] };
	} catch (error) {
		return { isError: true, content: [{ type: "text", text: knownError(error)[0] }] };
	}
}

const read = { readOnlyHint: true };
const write = { readOnlyHint: false };

function buildServer(userId: string) {
	const server = new McpServer({ name: "personal-finance", version: "1.0.0" });
	server.registerTool(
		"list_loans",
		{ description: "All loans with balance. Positive balance = they owe me; negative = I owe them.", annotations: read },
		() => result(() => getLoans(userId))
	);
	server.registerTool(
		"get_loan",
		{ description: "One loan with all its transactions, oldest first.", inputSchema: { loan_id: id }, annotations: read },
		(a) => result(() => getLoan(userId, a.loan_id))
	);
	server.registerTool(
		"create_loan",
		{
			description: `Create a loan (one per person or purpose; title must be unique) with its first transaction. ${txHelp}`,
			inputSchema: createLoanSchema.shape,
			annotations: write,
		},
		(a) => result(() => createLoan(userId, a))
	);
	server.registerTool(
		"add_transaction",
		{ description: `Record a payment on a loan. Returns the new balance. ${txHelp}`, inputSchema: { loan_id: id, ...tx }, annotations: write },
		({ loan_id, ...t }) => result(() => addTransaction(userId, loan_id, t))
	);
	server.registerTool(
		"edit_transaction",
		{
			description: `Replace a transaction. Send every field, not only the changed ones; omitted optional text is cleared. ${txHelp}`,
			inputSchema: { loan_id: id, transaction_id: id, ...tx },
			annotations: write,
		},
		({ loan_id, transaction_id, ...t }) => result(() => editTransaction(userId, loan_id, transaction_id, t))
	);
	server.registerTool(
		"delete_transaction",
		{ description: "Delete a transaction; the loan balance is adjusted.", inputSchema: { loan_id: id, transaction_id: id }, annotations: write },
		(a) => result(() => deleteTransaction(userId, a.loan_id, a.transaction_id))
	);
	return server;
}

// Stateless: a fresh server per request, so it fits serverless. GET (server-sent stream) is not offered.
export async function POST(req: Request) {
	const userId = await userForToken(req.headers.get("authorization"));
	if (!userId) return Response.json({ error: "Invalid or revoked token" }, { status: 401 });
	const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
	await buildServer(userId).connect(transport);
	return transport.handleRequest(req);
}
