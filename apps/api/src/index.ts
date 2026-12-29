import { createApp } from "@/app";
import { openDatabase } from "@/db/open";
import { env } from "@/env";
import { createDiskStorage } from "@/lib/image-storage";

createApp(openDatabase(), createDiskStorage(env.imageDir)).listen(env.port);
console.log(`API on http://localhost:${env.port}/api (${env.databaseDialect})`);
