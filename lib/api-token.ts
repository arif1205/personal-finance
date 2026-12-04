import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

// Tokens are 256 random bits, so a fast unsalted hash is enough; bcrypt would only slow every MCP call.
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export function newToken() {
	const token = `pf_${randomBytes(32).toString("base64url")}`;
	return { token, tokenHash: hash(token) };
}

/** The active user a `Bearer pf_…` header belongs to, or null. */
export async function userForToken(authorization: string | null): Promise<string | null> {
	const token = authorization?.match(/^Bearer (pf_[A-Za-z0-9_-]{43})$/)?.[1];
	if (!token) return null;
	const row = await db.apiToken.findUnique({
		where: { tokenHash: hash(token) },
		select: { id: true, userId: true, user: { select: { status: true } } },
	});
	if (!row || row.user.status !== "ACTIVE") return null;
	await db.apiToken.update({ where: { id: row.id }, data: { lastUsedAt: new Date() } });
	return row.userId;
}
