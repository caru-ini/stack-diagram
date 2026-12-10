import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema.ts";

// A pool because one pg Client runs parallel queries one at a time; Workers allow 6 connections per request.
const connect = (connectionString: string) =>
  drizzle({ client: new Pool({ connectionString, max: 5 }), schema, casing: "snake_case" });

export const getDb = () => connect(env.HYPERDRIVE.connectionString);

/** Reads may be up to 75 s old, so use it only for public reads, never for writes, auth or limits. */
export const getCachedDb = () => connect(env.HYPERDRIVE_CACHED.connectionString);

export type Db = ReturnType<typeof getDb>;
