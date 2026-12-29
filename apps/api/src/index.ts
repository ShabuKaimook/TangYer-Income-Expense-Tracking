import { createApp } from "@/app";
import { createDb } from "@/db/client";
import { env } from "@/lib/env";
import { createDiskStorage } from "@/lib/image-storage";

createApp(createDb(env.databaseUrl, env.databaseAuthToken), createDiskStorage(env.imageDir)).listen(env.port);
console.log(`API on http://localhost:${env.port}/api`);
