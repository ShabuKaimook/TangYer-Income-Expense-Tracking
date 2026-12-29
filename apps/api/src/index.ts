import { createApp } from "@/app";
import { createDb } from "@/db/client";
import { env } from "@/env";

createApp(createDb(env.databaseUrl, env.databaseAuthToken)).listen(env.port);
console.log(`API on http://localhost:${env.port}/api`);
