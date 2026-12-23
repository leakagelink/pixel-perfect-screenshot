import EmbeddedPostgres from "embedded-postgres";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const databaseDir = resolve(".pgdata");
mkdirSync(databaseDir, { recursive: true });

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "kaamsetu",
  password: "local-dev-only",
  port: 5432,
  persistent: true,
});

await pg.initialise();
await pg.start();
try {
  await pg.createDatabase("kaamsetu");
} catch {
  // Database already exists on subsequent starts.
}
console.log("Embedded PostgreSQL is running on localhost:5432");
