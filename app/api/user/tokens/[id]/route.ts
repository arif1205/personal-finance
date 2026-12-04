import { authedRoute, NotFoundError } from "@/lib/api";
import { db } from "@/lib/db";

export const DELETE = authedRoute<{ id: string }>(async ({ userId, params }) => {
	const { count } = await db.apiToken.deleteMany({ where: { id: params.id, userId } });
	if (!count) throw new NotFoundError("This token no longer exists.");
});
