// Runs a real Postgres server from npm, so nothing has to be installed. Data is kept in .pgdata.
import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";

// The address, name and password come from DATABASE_URL in .env.
const url = new URL(process.env.DATABASE_URL ?? "");
if (url.hostname !== "localhost") throw new Error("DATABASE_URL is not a local database, so there is nothing to start.");
const pg = new EmbeddedPostgres({
  databaseDir: "./.pgdata", user: url.username, password: url.password, port: Number(url.port), persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});
const isNew = !existsSync("./.pgdata/PG_VERSION");
if (isNew) await pg.initialise();
await pg.start();
if (isNew) await pg.createDatabase(url.pathname.slice(1));
console.log(`Postgres is ready on port ${url.port}. Press Ctrl+C to stop.`);
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
