import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const entry = resolve(".output/server/index.mjs");
await import(pathToFileURL(entry).href);
