import "server-only";
import { db } from "./db";
import { UserError } from "./errors";

/** Fixed-window limiter held in Postgres, so it works across server instances. */
export async function rateLimit(key: string, max: number, windowSeconds: number) {
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, (now() AT TIME ZONE 'utc') + make_interval(secs => ${windowSeconds}::int))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < (now() AT TIME ZONE 'utc') THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < (now() AT TIME ZONE 'utc') THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  if (Number(rows[0].count) > max) throw new UserError("Too many attempts. Please wait a while and try again.");
}
