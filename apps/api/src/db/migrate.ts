import { openDatabase } from "@/db/open";

const database = openDatabase();
await database.migrate();
await database.close();
console.log("Database is up to date");
