import { authedRoute } from "@/lib/api";
import { newToken } from "@/lib/api-token";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({ name: z.string().trim().min(1, "Enter a name.").max(60, "Keep the name under 60 characters.") });

// The raw token is returned only here; afterwards only its hash exists.
export const POST = authedRoute(async ({ userId, req }) => {
	const { name } = createSchema.parse(await req.json());
	const { token, tokenHash } = newToken();
	await db.apiToken.create({ data: { name, tokenHash, userId } });
	return { token };
});
